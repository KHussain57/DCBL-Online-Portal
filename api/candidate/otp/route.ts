import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

declare global {
  var __DCBL_OTP_CACHE__: Map<string, { otp: string; expiresAt: number; arn: string; mobile: string }> | undefined;
}
if (!global.__DCBL_OTP_CACHE__) {
  global.__DCBL_OTP_CACHE__ = new Map();
}
const otpCache = global.__DCBL_OTP_CACHE__;

function loadCandidates() {
  const paths = [
    path.join(process.cwd(), "data", "dat25_candidates.json"),
    path.join(process.cwd(), "src", "data", "dat25_candidates.json")
  ];
  for (const p of paths) {
    if (fs.existsSync(p)) {
      try {
        return JSON.parse(fs.readFileSync(p, "utf-8"));
      } catch (e) {}
    }
  }
  return [];
}

function clean(val: any): string {
  if (!val) return "";
  return String(val).trim().replace(/^\+91/, "").replace(/^0+/, "").toUpperCase();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawId = body.mobile || body.phone || body.identifier || body.arn || body.rollNo || "";
    const cleanId = clean(rawId);

    if (!cleanId) {
      return NextResponse.json(
        { success: false, ok: false, message: "Please provide your Mobile Number or ARN." },
        { status: 400 }
      );
    }

    const candidates = loadCandidates();
    const candidate = candidates.find((c: any) => {
      return clean(c.mobile || c.phone) === cleanId || clean(c.arn || c.rollNo) === cleanId;
    });

    if (!candidate) {
      return NextResponse.json(
        { success: false, ok: false, message: `Candidate with "${rawId}" not found in offline records.` },
        { status: 404 }
      );
    }

    // Dynamic 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000;

    otpCache.set(clean(candidate.mobile), { otp: generatedOtp, expiresAt, arn: candidate.arn, mobile: candidate.mobile });
    otpCache.set(clean(candidate.arn), { otp: generatedOtp, expiresAt, arn: candidate.arn, mobile: candidate.mobile });

    console.log(`\n======================================================`);
    console.log(`🔑 [DCBL PORTAL — REAL TIME OTP GENERATED]`);
    console.log(`   Candidate Name : ${candidate.name}`);
    console.log(`   ARN            : ${candidate.arn}`);
    console.log(`   Mobile Number  : ${candidate.mobile}`);
    console.log(`   OTP CODE       : >>> ${generatedOtp} <<< (Valid for 10 min)`);
    console.log(`======================================================\n`);

    return NextResponse.json({
      success: true,
      ok: true,
      status: "success",
      message: `OTP generated for ${candidate.name} (Mobile: ...${String(candidate.mobile).slice(-4)}).`,
      otp: generatedOtp,
      devOtp: generatedOtp,
      maskedMobile: `XXXXXX${String(candidate.mobile).slice(-4)}`,
      candidate: {
        arn: candidate.arn,
        name: candidate.name,
        mobile: candidate.mobile
      },
      user: {
        arn: candidate.arn,
        name: candidate.name,
        mobile: candidate.mobile
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, ok: false, message: error?.message || "Failed to generate OTP." },
      { status: 500 }
    );
  }
}