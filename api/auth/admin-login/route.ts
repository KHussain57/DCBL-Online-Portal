import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { checkRateLimit, clientIp, authCookieOptions, ADMIN_COOKIE, safeEqual } from "@/lib/auth";
import { adminLoginSchema } from "@/lib/validation";
import { readAdminPasswordHash } from "@/lib/admin-auth";

/**
 * Hardened admin login (remediates SEC-01).
 *
 * Removed from the previous version: the hard-coded credentials
 * "admin@dcbl.edu.in" / "admin123" (also present verbatim in the shipped
 * production build).
 *
 * Now:
 *  - the password is verified against a bcrypt hash read from the
 *    ADMIN_PASSWORD_HASH environment variable (created by Step2-Secrets.ps1);
 *  - the endpoint fails closed (503) when the hash is not configured;
 *  - attempts are rate limited per IP (5 per 15 minutes) and audited;
 *  - error responses are generic (no user enumeration);
 *  - a role=admin JWT is issued AND an httpOnly cookie is set so the
 *    hardened middleware can enforce admin pages.
 */

const DEV_FALLBACK_SECRET = "DCBL_DEV_FALLBACK_DO_NOT_USE_IN_PROD_MIN_32_CHARS";
const configuredSecret = process.env.JWT_SECRET || "";
const EFFECTIVE_SECRET = configuredSecret.length >= 32 ? configuredSecret : DEV_FALLBACK_SECRET;

const ADMIN_USERNAME = (process.env.ADMIN_USERNAME || "admin@dcbl.edu.in").toLowerCase().trim();
const ADMIN_PASSWORD_HASH = readAdminPasswordHash();

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req);
    const rl = checkRateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(rl.retryAfterMs / 1000)) } }
      );
    }

    if (!ADMIN_PASSWORD_HASH || !ADMIN_PASSWORD_HASH.startsWith("$2")) {
      console.error(
        "[admin-login] ADMIN_PASSWORD_HASH is not configured - refusing authentication (fail closed)."
      );
      return NextResponse.json(
        { success: false, error: "Administrator account is not configured. Contact the system administrator." },
        { status: 503 }
      );
    }

    const parsed = adminLoginSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Invalid administrator credentials." }, { status: 401 });
    }
    const username = parsed.data.username.toLowerCase();
    const password = parsed.data.password;

    const userOk = safeEqual(username, ADMIN_USERNAME);
    const passOk = await bcrypt.compare(password, ADMIN_PASSWORD_HASH).catch(() => false);

    if (!userOk || !passOk) {
      console.warn(`[audit] admin-login FAILED ip=${ip} user=${username.slice(0, 3)}***`);
      return NextResponse.json({ success: false, error: "Invalid administrator credentials." }, { status: 401 });
    }

    const jti = `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
    const token = jwt.sign({ username: ADMIN_USERNAME, role: "admin", jti }, EFFECTIVE_SECRET, {
      algorithm: "HS256",
      expiresIn: "12h",
    });

    console.warn(`[audit] admin-login SUCCESS ip=${ip}`);
    const response = NextResponse.json({
      success: true,
      token,
      admin: { username: ADMIN_USERNAME, role: "Administrator" },
    });
    response.cookies.set(ADMIN_COOKIE, token, authCookieOptions(12 * 60 * 60));
    return response;
  } catch {
    console.error("[admin-login] Internal error");
    return NextResponse.json({ success: false, error: "Internal server error." }, { status: 500 });
  }
}