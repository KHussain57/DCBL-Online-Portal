import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { store } from "@/lib/demo-store";
import { checkRateLimit, clientIp } from "@/lib/auth";
import { mobileSchema, passwordSchema, zodMessage } from "@/lib/validation";

/**
 * Hardened account registration.
 *
 * position-fixed vs. the previous version:
 *  - the object literal had duplicate keys (name/mobile/email/password/role
 *    listed twice) - a compile error;
 *  - `...body` was spread into the stored record, letting a caller plant
 *    arbitrary fields (e.g. role: "admin") in the account file;
 *  - weak 6-character password policy and no rate limiting.
 */

const registerSchema = z.object({
  name: z.string({ required_error: "Name is required." }).trim().min(2, "Name is required.").max(100, "Name is too long."),
  mobile: mobileSchema,
  email: z.string({ required_error: "Email ID is required." }).trim().email("A valid email ID is required.").max(120),
  password: passwordSchema,
});

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req);
    if (!checkRateLimit(`register:${ip}`, 5, 15 * 60 * 1000).allowed) {
      return NextResponse.json({ success: false, error: "Too many requests. Please try again later." }, { status: 429 });
    }

    const parsed = registerSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: zodMessage(parsed.error) }, { status: 400 });
    }
    const { name, mobile, email, password } = parsed.data;

    const uniqueness = store.checkCandidateUniqueness({ phone: mobile, email });
    if (!uniqueness.isUnique) {
      return NextResponse.json(
        { success: false, error: uniqueness.message, field: uniqueness.field },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const candidate = store.addCandidate({ name, mobile, email, passwordHash });

    const { password: _password, ...safeUser } = candidate;
    return NextResponse.json({
      success: true,
      user: safeUser,
      message: "Account created successfully.",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Registration failed.";
    if (message.toLowerCase().includes("already registered")) {
      return NextResponse.json({ success: false, error: message }, { status: 409 });
    }
    console.error("[register] Internal error");
    return NextResponse.json({ success: false, error: "Registration failed." }, { status: 500 });
  }
}