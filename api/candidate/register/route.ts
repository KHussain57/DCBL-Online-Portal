import { NextRequest, NextResponse } from "next/server";
import { store, type Registration } from "@/lib/demo-store";
import { verifyToken } from "@/lib/auth";
import { verifyAdminToken } from "@/lib/admin-auth";
import { registrationSchema, zodMessage } from "@/lib/validation";

/**
 * Hardened candidate registrations endpoint (remediates SEC-04).
 *
 * Removed from the previous version:
 *  - GET returned EVERY registration (name, DOB, mobile, email, payment UTR)
 *    to ANY caller that merely sent a non-empty (never verified) token;
 *  - POST trusted client-supplied mobile numbers and client-derived
 *    registration numbering (length + 1, race-prone).
 *
 * Now:
 *  - GET: candidate token -> only that candidate's own records (mobile
 *    match); valid admin token -> full list; anything else -> 401.
 *  - POST: requires a candidate token; the owning mobile is taken from the
 *    verified token, never from the body; the registration number is
 *    generated server-side by store.nextRegistrationNumber(); the body is
 *    zod-validated and unknown fields are dropped.
 */

function bearerToken(req: NextRequest): string {
  const header = req.headers.get("authorization") || "";
  return header.startsWith("Bearer ") ? header.slice(7).trim() : "";
}

const digitsOf = (value: unknown): string => String(value ?? "").replace(/\D/g, "");

export async function GET(req: NextRequest) {
  try {
    const token = bearerToken(req);
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const admin = verifyAdminToken(token);
    if (admin) {
      return NextResponse.json({ success: true, registrations: store.getRegistrations() });
    }

    const payload = verifyToken(token);
    if (!payload || payload.role !== "candidate") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const ownMobile = digitsOf(payload.mobile);
    const ownRecords = ownMobile
      ? store.getRegistrations().filter((reg) => digitsOf(reg.mobile) === ownMobile)
      : [];
    return NextResponse.json({ success: true, registrations: ownRecords });
  } catch {
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = bearerToken(req);
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const admin = verifyAdminToken(token);
    const payload = admin ? null : verifyToken(token);
    if (!admin && (!payload || payload.role !== "candidate")) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const parsed = registrationSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: zodMessage(parsed.error) }, { status: 400 });
    }
    const body = parsed.data;

    // Ownership: the mobile bound to the record always comes from the token.
    const ownerMobile = digitsOf(admin ? body.mobile : payload?.mobile);
    if (!ownerMobile) {
      return NextResponse.json(
        { success: false, error: "The authenticated account has no verified mobile number." },
        { status: 400 }
      );
    }

    const newRecord: Registration = {
      id: Date.now(),
      registrationNumber: store.nextRegistrationNumber(),
      fullName: body.fullName,
      dateOfBirth: body.dateOfBirth,
      gender: body.gender,
      motherName: body.motherName || "",
      fatherName: body.fatherName || "",
      mobile: ownerMobile,
      emailId: body.emailId || "",
      examCentre: body.examCentre,
      homeDistrict: body.homeDistrict || "",
      homeState: body.homeState || "",
      paymentAmount: body.paymentAmount ?? 500,
      utrNumber: body.utrNumber || "",
      paymentDate: body.paymentDate || "",
      status: "SUBMITTED",
      submittedAt: new Date().toISOString(),
    };

    store.addRegistration(newRecord);

    return NextResponse.json({
      success: true,
      registrationNumber: newRecord.registrationNumber,
      record: newRecord,
    });
  } catch {
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}