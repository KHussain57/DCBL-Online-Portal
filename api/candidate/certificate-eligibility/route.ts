import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const classRollNumber = (req.nextUrl.searchParams.get("classRollNumber") || "").trim();

    if (!classRollNumber) {
      return NextResponse.json({ error: "Class Roll Number is required" }, { status: 400 });
    }

    const paddedRoll = classRollNumber.padStart(5, "0");
    const student = store.findAdmittedByRoll(paddedRoll) || store.findAdmittedByRoll(classRollNumber);

    if (!student) {
      return NextResponse.json(
        { success: false, error: "Admitted student record not found." },
        { status: 404 }
      );
    }

    const studentMobile = String(student.mobile || "").replace(/\D/g, "");
    const loggedMobile = String(decoded.mobile || "").replace(/\D/g, "");

    if (studentMobile && loggedMobile && studentMobile !== loggedMobile) {
      return NextResponse.json(
        { success: false, error: "Access denied: You are authorized to check eligibility only for your own Roll Number." },
        { status: 403 }
      );
    }

    const mspcEligibility = store.isEligibleForCertificate(paddedRoll, "MSPC");
    const diplomaEligibility = store.isEligibleForCertificate(paddedRoll, "DIPLOMA");

    const mspcApp = store
      .getCertificateApplications()
      .find(
        (a) =>
          String(a.classRollNumber || a.rollNumber || "").replace(/\D/g, "").padStart(5, "0") === paddedRoll &&
          a.certificateType === "MSPC"
      );
    const diplomaApp = store
      .getCertificateApplications()
      .find(
        (a) =>
          String(a.classRollNumber || a.rollNumber || "").replace(/\D/g, "").padStart(5, "0") === paddedRoll &&
          a.certificateType === "DIPLOMA"
      );

    return NextResponse.json({
      success: true,
      student: {
        fullName: student.fullName || student.studentName,
        classRollNumber: student.classRollNumber,
        regNo: student.regNo || student.registrationNumber,
        dateOfBirth: student.dateOfBirth,
        motherName: student.motherName,
        fatherName: student.fatherName,
        mobile: student.mobile,
        email: student.email,
      },
      mspc: {
        isEligible: !!mspcEligibility,
        eligibilityData: mspcEligibility,
        hasApplied: !!mspcApp,
        alreadyIssued: (mspcApp && mspcApp.status === "ISSUED") || store.isCertificateIssued(paddedRoll, "MSPC"),
        application: mspcApp || null,
      },
      diploma: {
        isEligible: !!diplomaEligibility,
        eligibilityData: diplomaEligibility,
        hasApplied: !!diplomaApp,
        alreadyIssued: (diplomaApp && diplomaApp.status === "ISSUED") || store.isCertificateIssued(paddedRoll, "DIPLOMA"),
        application: diplomaApp || null,
      },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
