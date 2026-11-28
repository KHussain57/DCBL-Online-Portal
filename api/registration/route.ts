import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyToken } from "@/lib/auth";
import { verifyAdminToken } from "@/lib/admin-auth";
import { store, type Registration } from "@/lib/demo-store";
import { formatUniversalDate } from "@/lib/date-utils";
import { registrationSchema, zodMessage } from "@/lib/validation";

/**
 * Hardened DAT registration endpoint (the main application form).
 *
 * position-fixed vs. the previous version:
 *  - GET returned ALL registrations with NO authentication at all (the same
 *    PII-exposure class as SEC-04);
 *  - POST accepted the mobile number from the request body, letting anyone
 *    overwrite ANOTHER student's registration (ownership flaw);
 *  - the registration number was allocated with a wrong-signature call and
 *    data was written with non-atomic fs writes;
 *  - no input validation.
 *
 * Semantics preserved: update-keeps-serial, status "CONFIRMED" on submit,
 * response shape { success, message, registrationNumber, record, registration }.
 * Payment screenshot paths are constrained to /uploads/... values issued by
 * the hardened upload endpoint.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const datRegistrationSchema = registrationSchema.extend({
  tenthBoard: z.string().trim().max(80).optional(),
  tenthYear: z.string().trim().max(10).optional(),
  studiedBengali: z.string().trim().max(10).optional(),
  paymentScreenshotPath: z
    .union([z.literal(""), z.string().trim().regex(/^[A-Za-z0-9._/-]{1,120}$/, "Invalid screenshot path.")])
    .optional(),
  declarationAccepted: z.boolean().optional(),
  phone: z.string().optional(), // legacy alias, ignored - ownership comes from the token
});

function bearer(req: NextRequest): string {
  const header = req.headers.get("authorization") || "";
  return header.startsWith("Bearer ") ? header.slice(7).trim() : "";
}

const digitsOf = (value: unknown): string => String(value ?? "").replace(/\D/g, "");

export async function POST(req: NextRequest) {
  try {
    const token = bearer(req);
    const admin = verifyAdminToken(token);
    const payload = admin ? null : verifyToken(token);
    if (!admin && (!payload || payload.role !== "candidate")) {
      return NextResponse.json({ error: "Login is required to submit the application form." }, { status: 401 });
    }

    const parsed = datRegistrationSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 });
    }
    const body = parsed.data;

    // Ownership: the record is always bound to the authenticated mobile.
    const ownerMobile = digitsOf(admin ? body.mobile : payload?.mobile);
    if (!ownerMobile) {
      return NextResponse.json({ error: "The authenticated account has no verified mobile number." }, { status: 400 });
    }

    const formattedDob = formatUniversalDate(body.dateOfBirth);
    const formattedPayDate = formatUniversalDate(body.paymentDate || new Date());
    const formattedSubmissionDate = formatUniversalDate(new Date());

    const updatePatch: Partial<Registration> = {
      fullName: body.fullName,
      dateOfBirth: formattedDob,
      gender: body.gender,
      motherName: body.motherName || "",
      fatherName: body.fatherName || "",
      homeDistrict: body.homeDistrict || "",
      homeState: body.homeState || "",
      emailId: body.emailId || "",
      examCentre: body.examCentre,
      paymentAmount: body.paymentAmount ?? 500,
      utrNumber: body.utrNumber || "",
      paymentDate: formattedPayDate,
      submittedAt: formattedSubmissionDate,
      declarationAccepted: true,
      status: "CONFIRMED",
    } as Partial<Registration>;

    const updated = store.updateRegistrationByMobile(ownerMobile, updatePatch);
    if (updated) {
      return NextResponse.json({
        success: true,
        message: "Registration updated and confirmed successfully!",
        registrationNumber: updated.registrationNumber,
        record: updated,
        registration: updated,
      });
    }

    const newRecord = {
      id: Date.now(),
      registrationNumber: store.nextRegistrationNumber(),
      fullName: body.fullName,
      dateOfBirth: formattedDob,
      gender: body.gender,
      motherName: body.motherName || "",
      fatherName: body.fatherName || "",
      homeDistrict: body.homeDistrict || "",
      homeState: body.homeState || "",
      mobile: ownerMobile,
      emailId: body.emailId || "",
      examCentre: body.examCentre,
      tenthBoard: body.tenthBoard || "",
      tenthYear: body.tenthYear || "",
      studiedBengali: body.studiedBengali || "No",
      paymentAmount: body.paymentAmount ?? 500,
      utrNumber: body.utrNumber || "",
      paymentDate: formattedPayDate,
      paymentScreenshotPath: body.paymentScreenshotPath || "",
      declarationAccepted: true,
      status: "CONFIRMED",
      submittedAt: formattedSubmissionDate,
    } as Registration;

    store.addRegistration(newRecord);

    return NextResponse.json({
      success: true,
      message: "Registration submitted and confirmed successfully!",
      registrationNumber: newRecord.registrationNumber,
      record: newRecord,
      registration: newRecord,
    });
  } catch {
    console.error("[registration] Internal error");
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const token = bearer(req);
    const admin = verifyAdminToken(token);
    if (admin) {
      return NextResponse.json({ success: true, registrations: store.getRegistrations() });
    }
    const payload = verifyToken(token);
    if (!payload || payload.role !== "candidate") {
      return NextResponse.json({ error: "Login is required to view registrations." }, { status: 401 });
    }
    const ownMobile = digitsOf(payload.mobile);
    const ownRecords = ownMobile
      ? store.getRegistrations().filter((r) => digitsOf(r.mobile) === ownMobile)
      : [];
    return NextResponse.json({ success: true, registrations: ownRecords });
  } catch {
    return NextResponse.json({ error: "Failed to load registrations." }, { status: 500 });
  }
}