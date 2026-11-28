import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { store } from "@/lib/demo-store";
import { generateToken, checkRateLimit, clientIp, authCookieOptions, CANDIDATE_COOKIE } from "@/lib/auth";
import { mobileSchema, passwordSchema, zodMessage } from "@/lib/validation";

/**
 * Hardened signup (token-issuing variant).
 * position-fixed vs. the previous version: calls to store methods that did not exist
 * (every signup returned HTTP 500), weak password policy, no rate limiting.
 * An httpOnly session cookie is now also issued so middleware can enforce
 * protected pages.
 */

const signupSchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(100, "Name is too long."),
  mobile: mobileSchema,
  email: z.string().trim().email("A valid email ID is required.").max(120),
  password: passwordSchema,
});

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req);
    if (!checkRateLimit(`signup:${ip}`, 5, 15 * 60 * 1000).allowed) {
      return NextResponse.json({ success: false, error: "Too many requests. Please try again later." }, { status: 429 });
    }

    const parsed = signupSchema.safeParse(await req.json().catch(() => ({})));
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

    const token = generateToken({
      userId: candidate.id as string,
      mobile: candidate.mobile,
      email: candidate.email,
      name: candidate.name,
      role: "candidate",
    });

    const response = NextResponse.json({
      success: true,
      message: "Account created successfully.",
      token,
      user: {
        id: candidate.id,
        name: candidate.name,
        mobile: candidate.mobile,
        email: candidate.email,
      },
    });
    response.cookies.set(CANDIDATE_COOKIE, token, authCookieOptions(7 * 24 * 60 * 60));
    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create account.";
    if (message.toLowerCase().includes("already registered")) {
      return NextResponse.json({ success: false, error: message }, { status: 409 });
    }
    console.error("[signup] Internal error");
    return NextResponse.json({ success: false, error: "Failed to create account." }, { status: 500 });
  }
}