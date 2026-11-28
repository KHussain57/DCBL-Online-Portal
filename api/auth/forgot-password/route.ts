import { NextRequest, NextResponse } from "next/server";
import { hashPassword, checkRateLimit, clientIp, validatePasswordStrength } from "@/lib/auth";
import { store } from "@/lib/demo-store";
import { issueOtp, verifyOtp, consumeVerified } from "@/lib/otp";
import { forgotRequestSchema, forgotResetSchema, zodMessage } from "@/lib/validation";

/**
 * Hardened password reset.
 *
 * Also fixes a functional bug: the previous implementation called
 * store.findCandidateByMobile / addOtp / findValidOtp / updateCandidatePassword,
 * none of which existed on the store - every call returned HTTP 500.
 *
 * Flow:
 *  - step "request": verifies the account exists, issues a hashed server-side
 *    OTP (never returned to the client in production; dev builds may echo
 *    devOtp for the demo screen).
 *  - step "reset": verifies the OTP server-side BEFORE touching the password,
 *    enforces the password policy, then consumes the verification.
 */

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req);
    if (!checkRateLimit(`forgot:${ip}`, 10, 15 * 60 * 1000).allowed) {
      return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const step = String(body?.step || "").toLowerCase();

    if (step === "request") {
      const parsed = forgotRequestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 });
      }
      const mobile = parsed.data.mobile;

      const candidate = store.findCandidateByMobile(mobile);
      if (!candidate) {
        return NextResponse.json({ error: "No account found with this mobile number" }, { status: 404 });
      }

      const issued = issueOtp(mobile, "reset");
      if (!issued.ok) {
        return NextResponse.json({ error: issued.error || "Failed to send OTP" }, { status: 429 });
      }

      const out: Record<string, unknown> = { success: true, message: "OTP sent" };
      if (issued.devCode && !process.env.DATABASE_URL) {
        out.devOtp = issued.devCode; // demo builds only
      }
      return NextResponse.json(out);
    }

    if (step === "reset") {
      const parsed = forgotResetSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 });
      }
      const { mobile, otp, newPassword } = parsed.data;

      const verification = verifyOtp(mobile, "reset", otp);
      if (!verification.ok) {
        return NextResponse.json({ error: verification.error || "Invalid or expired OTP" }, { status: 401 });
      }

      const strength = validatePasswordStrength(newPassword);
      if (!strength.valid) {
        return NextResponse.json({ error: strength.errors.join(" ") }, { status: 400 });
      }

      const passwordHash = await hashPassword(newPassword);
      const updated = store.updateCandidatePassword(mobile, passwordHash);
      consumeVerified(mobile, "reset");

      if (!updated) {
        return NextResponse.json({ error: "No account found with this mobile number" }, { status: 404 });
      }
      console.warn(`[audit] forgot-password reset SUCCESS ip=${ip} mobile=***${mobile.slice(-4)}`);
      return NextResponse.json({
        success: true,
        message: "Password reset successfully. Please login with your new password.",
      });
    }

    return NextResponse.json({ error: "Invalid step" }, { status: 400 });
  } catch {
    console.error("[forgot-password] Internal error");
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}