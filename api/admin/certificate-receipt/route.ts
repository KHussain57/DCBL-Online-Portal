import { NextRequest, NextResponse } from "next/server";
import { store, CertificateStatus } from "@/lib/demo-store";
import { verifyToken } from "@/lib/auth";
import { verifyAdminToken } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_STATUSES: CertificateStatus[] = [
  "SUBMITTED", "UNDER_REVIEW", "PENDING", "APPROVED", "REJECTED", "ISSUED",
];

function bearer(req: NextRequest): string {
  const header = req.headers.get("authorization") || "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}

/** Admin JWT (role=admin) or legacy admin session token. */
function adminIdentity(req: NextRequest): { username?: string } | null {
  const admin = verifyAdminToken(req);
  if (admin) return { username: admin.username };
  const decoded = verifyToken(bearer(req));
  if (decoded && decoded.role === "admin") return { username: decoded.username };
  return null;
}

function candidateIdentity(req: NextRequest) {
  return verifyToken(bearer(req));
}

// ── GET: list certificate applications ───────────────────────────────────────
export async function GET(req: NextRequest) {
  const admin = adminIdentity(req);
  const decoded = admin ? null : candidateIdentity(req);
  if (!admin && !decoded) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }

  const applications = store.getCertificateApplications();

  if (admin) {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const certType = searchParams.get("certType");
    const search = searchParams.get("search");

    let filtered = applications;
    if (status && status !== "ALL") filtered = filtered.filter((a) => a.status === status);
    if (certType && certType !== "ALL") filtered = filtered.filter((a) => a.certificateType === certType);
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          String(a.applicationNo || "").toLowerCase().includes(q) ||
          String(a.classRollNumber || a.rollNumber || "").toLowerCase().includes(q) ||
          String(a.fullName || "").toLowerCase().includes(q) ||
          String(a.paymentUtr || "").toLowerCase().includes(q) ||
          (a.certificateNumber && String(a.certificateNumber).toLowerCase().includes(q))
      );
    }

    return NextResponse.json({
      success: true,
      applications: filtered,
      stats: {
        total: applications.length,
        pending: applications.filter((a) => a.status === "PENDING" || a.status === "SUBMITTED" || a.status === "UNDER_REVIEW").length,
        approved: applications.filter((a) => a.status === "APPROVED").length,
        issued: applications.filter((a) => a.status === "ISSUED").length,
        rejected: applications.filter((a) => a.status === "REJECTED").length,
      },
    });
  }

  // Candidate: only their own applications (bound to logged-in mobile).
  const ownMobile = String(decoded!.mobile || "").replace(/\D/g, "");
  const own = applications.filter(
    (a) => String(a.mobile || "").replace(/\D/g, "") && String(a.mobile || "").replace(/\D/g, "") === ownMobile
  );
  return NextResponse.json({ success: true, applications: own });
}

// ── POST: admin status update OR candidate new application ───────────────────
export async function POST(req: NextRequest) {
  const admin = adminIdentity(req);
  const decoded = admin ? null : candidateIdentity(req);
  if (!admin && !decoded) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ success: false, error: "Invalid payload" }, { status: 400 });
  }

  // ── ADMIN ACTION: status update by applicationNo ─────────────────────────
  if (admin) {
    const { applicationNo, status, rejectionReason, certificateNumber } = body as Record<string, any>;
    if (!applicationNo || !status) {
      return NextResponse.json({ success: false, error: "Application number and status are required" }, { status: 400 });
    }
    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ success: false, error: `Status must be one of ${ALLOWED_STATUSES.join(", ")}` }, { status: 400 });
    }
    const updated = store.updateCertificateStatus(applicationNo, status, rejectionReason, certificateNumber);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Certificate application not found" }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      message: `Application ${updated.applicationNo} marked ${status}.`,
      application: updated,
    });
  }

  // ── CANDIDATE ACTION: submit a new certificate application ───────────────
  const {
    certificateType,
    regNo,
    classRollNumber,
    fullName,
    dateOfBirth,
    motherName,
    fatherName,
    mobile,
    email,
    yearOfPassing,
    grade,
    paymentUtr,
    paymentDate,
  } = body as Record<string, any>;

  if (certificateType !== "MSPC" && certificateType !== "DIPLOMA") {
    return NextResponse.json({ success: false, error: "Certificate type must be MSPC or DIPLOMA" }, { status: 400 });
  }
  if (!classRollNumber || !paymentUtr) {
    return NextResponse.json(
      { success: false, error: "Class Roll Number and Payment UTR are required" },
      { status: 400 }
    );
  }
  const utr = String(paymentUtr).trim();
  if (utr.length < 6) {
    return NextResponse.json({ success: false, error: "Payment UTR must be at least 6 characters." }, { status: 400 });
  }

  const paddedRoll = String(classRollNumber).replace(/\D/g, "").padStart(5, "0");

  // Ownership binding: the roll must belong to the logged-in candidate's mobile.
  const student = store.findAdmittedByRoll(paddedRoll);
  const loggedMobile = String(decoded!.mobile || "").replace(/\D/g, "");
  if (student && loggedMobile) {
    const studentMobile = String(student.mobile || "").replace(/\D/g, "");
    if (studentMobile && studentMobile !== loggedMobile) {
      return NextResponse.json(
        { success: false, error: "Access denied: You can apply only with your own Class Roll Number." },
        { status: 403 }
      );
    }
  }

  // 1. Server-side eligibility verification against the office list.
  const eligibility = store.findEligibilityByRoll(paddedRoll, certificateType);
  if (!eligibility) {
    return NextResponse.json(
      {
        success: false,
        error: `Roll Number ${paddedRoll} is not on the approved eligibility list for ${certificateType}. Please contact the DCBL Office.`,
      },
      { status: 403 }
    );
  }

  // 2. d-blocklist: already issued (offline register or online status).
  if (store.isCertificateIssued(paddedRoll, certificateType)) {
    return NextResponse.json(
      {
        success: false,
        error: `Your ${certificateType} certificate has already been issued. Please contact the DCBL Office for any query.`,
      },
      { status: 409 }
    );
  }

  // 3. Diploma pre-condition: MSPC must be APPROVED or ISSUED first.
  if (certificateType === "DIPLOMA") {
    const apps = store.getCertificateApplications();
    const mspcApp = apps.find(
      (a) =>
        String(a.classRollNumber || a.rollNumber || "").replace(/\D/g, "").padStart(5, "0") === paddedRoll &&
        a.certificateType === "MSPC"
    );
    const mspcCleared = mspcApp && (mspcApp.status === "APPROVED" || mspcApp.status === "ISSUED");
    if (!mspcCleared) {
      return NextResponse.json(
        {
          success: false,
          error: "Your Mark Sheet cum Provisional Certificate (MSPC) must be approved before applying for the Diploma Certificate.",
        },
        { status: 403 }
      );
    }
  }

  // 4. Prevent duplicate active applications for the same certificate type.
  const existing = store
    .getCertificateApplications()
    .find(
      (a) =>
        String(a.classRollNumber || a.rollNumber || "").replace(/\D/g, "").padStart(5, "0") === paddedRoll &&
        a.certificateType === certificateType &&
        a.status !== "REJECTED"
    );
  if (existing) {
    return NextResponse.json(
      {
        success: false,
        error: `An application for ${certificateType} (${existing.applicationNo}) has already been submitted and is currently ${existing.status}.`,
        application: existing,
      },
      { status: 409 }
    );
  }

  // 5. Create the application in the office record shape.
  const amount = certificateType === "MSPC" ? 150 : 250;
  const record = store.addCertificateApplication({
    certificateType,
    applicationNo: store.nextCertificateNumber(certificateType),
    regNo: String(regNo || student?.regNo || student?.registrationNumber || `DAT${new Date().getFullYear()}-${paddedRoll}`),
    classRollNumber: paddedRoll,
    fullName: String(fullName || student?.fullName || student?.studentName || eligibility.fullName || "Candidate").toUpperCase(),
    dateOfBirth: dateOfBirth ? String(dateOfBirth) : String(student?.dateOfBirth || ""),
    motherName: motherName ? String(motherName) : String(student?.motherName || ""),
    fatherName: fatherName ? String(fatherName) : String(student?.fatherName || ""),
    mobile: String(mobile || decoded!.mobile || ""),
    email: String(email || decoded!.email || ""),
    examPassed: "DCBL",
    yearOfPassing: String(yearOfPassing || eligibility.yearOfPassing || new Date().getFullYear()),
    grade: String(grade || eligibility.grade || "N/A").toUpperCase(),
    paymentAmount: amount,
    paymentUtr: utr.toUpperCase(),
    paymentDate: paymentDate ? String(paymentDate) : "",
    status: "SUBMITTED",
  });

  return NextResponse.json({
    success: true,
    message: `${certificateType} application (${record.applicationNo}) submitted successfully.`,
    application: record,
  });
}
