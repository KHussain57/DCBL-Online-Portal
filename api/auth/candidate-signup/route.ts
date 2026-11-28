import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { store } from "@/lib/demo-store";
import { checkRateLimit, clientIp } from "@/lib/auth";
import { mobileSchema, passwordSchema, zodMessage } from "@/lib/validation";

/**
 * Hardened candidate signup (non-token variant).
 * position-fixed vs. the previous version: calls to store methods that did not exist
 * (every signup returned HTTP 500), weak password policy, no rate limiting.
 */

const candidateSignupSchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(100, "Name is too long."),
  mobile: mobileSchema,
  email: z.string().trim().email("A valid email ID is required.").max(120),
  password: passwordSchema,
});

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req);
    if (!checkRateLimit(`candidate-signup:${ip}`, 5, 15 * 60 * 1000).allowed) {
      return NextResponse.json({ success: false, error: "Too many requests. Please try again later." }, { status: 429 });
    }

    const parsed = candidateSignupSchema.safeParse(await req.json().catch(() => ({})));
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

    return NextResponse.json({
      success: true,
      message: "Account created successfully. Please log in with your mobile number and password.",
      candidate: {
        id: candidate.id,
        name: candidate.name,
        mobile: candidate.mobile,
        email: candidate.email,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create account.";
    if (message.toLowerCase().includes("already registered")) {
      return NextResponse.json({ success: false, error: message }, { status: 409 });
    }
    console.error("[candidate-signup] Internal error");
    return NextResponse.json({ success: false, error: "Failed to create account." }, { status: 500 });
  }
}