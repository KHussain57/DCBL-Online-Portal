import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

declare global {
  var __DCBL_OTP_CACHE__: Map<string, { otp: string; expiresAt: number; arn: string; mobile: string }> | undefined;
}
const otpCache = global.__DCBL_OTP_CACHE__ || new Map();

function clean(val: any): string {
  if (!val) return "";
  return String(val).trim().replace(/^\+91/, "").replace(/^0+/, "").toUpperCase();
}

function loadCandidate(arn: string) {
  const paths = [
    path.join(process.cwd(), "data", "dat25_candidates.json"),
    path.join(process.cwd(), "src", "data", "dat25_candidates.json")
  ];
  for (const p of paths) {
    if (fs.existsSync(p)) {
      try {
        const list = JSON.parse(fs.readFileSync(p, "utf-8"));
        return list.find((c: any) => clean(c.arn) === clean(arn) || clean(c.mobile) === clean(arn));
      } catch (e) {}
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawId = body.mobile || body.phone || body.identifier || body.arn || body.rollNo || "";
    const inputOtp = String(body.otp || body.code || "").trim();

    const cleanId = clean(rawId);
    if (!cleanId || !inputOtp) {
      return NextResponse.json(
        { success: false, ok: false, message: "Identifier and OTP code are required." },
        { status: 400 }
      );
    }

    const record = otpCache.get(cleanId);
    if (!record) {
      return NextResponse.json(
        { success: false, ok: false, message: "No active OTP session found. Please request an OTP first." },
        { status: 400 }
      );
    }

    if (Date.now() > record.expiresAt) {
      otpCache.delete(cleanId);
      return NextResponse.json(
        { success: false, ok: false, message: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (record.otp !== inputOtp) {
      return NextResponse.json(
        { success: false, ok: false, message: "Incorrect OTP code entered." },
        { status: 400 }
      );
    }

    // Valid OTP — consume it
    otpCache.delete(cleanId);
    const candidate = loadCandidate(record.arn);

    if (!candidate) {
      return NextResponse.json(
        { success: false, ok: false, message: "Candidate record could not be loaded." },
        { status: 404 }
      );
    }

    const candidateData = {
      id: candidate.arn || candidate.rollNo,
      arn: candidate.arn || candidate.rollNo,
      rollNo: candidate.arn || candidate.rollNo,
      name: candidate.name,
      fullName: candidate.name,
      mobile: candidate.mobile,
      phone: candidate.mobile,
      email: candidate.email,
      dob: candidate.dob,
      dateOfBirth: candidate.dob,
      mother: candidate.mother || candidate.motherName,
      motherName: candidate.mother || candidate.motherName,
      father: candidate.father || candidate.fatherName,
      fatherName: candidate.father || candidate.fatherName,
      hslc: candidate.hslc || candidate.hslcPassingYear,
      hslcPassingYear: candidate.hslc || candidate.hslcPassingYear,
      bengali: candidate.bengali || "NO",
      bengaliStudied: candidate.bengali || "NO",
      district: candidate.district,
      homeDistrict: candidate.district,
      state: candidate.state,
      homeState: candidate.state,
      centre: candidate.centre,
      examCentre: candidate.centre,
      venue: candidate.venue,
      examVenue: candidate.venue,
      session: "2025–2026",
      course: "Diploma in Bengali Language (DCBL)",
      status: "ACTIVE",
      role: "CANDIDATE"
    };

    const res = NextResponse.json({
      success: true,
      ok: true,
      status: "success",
      message: "Authentication successful.",
      candidate: candidateData,
      user: candidateData,
      data: candidateData
    });

    res.cookies.set("dcbl_candidate_session", candidateData.arn, {
      path: "/",
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 7
    });
    res.cookies.set("candidate_arn", candidateData.arn, {
      path: "/",
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 7
    });

    return res;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, ok: false, message: error?.message || "Failed to verify OTP." },
      { status: 500 }
    );
  }
}