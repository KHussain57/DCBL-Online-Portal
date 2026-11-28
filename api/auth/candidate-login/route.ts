import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

let bcrypt: any = null;
try {
  bcrypt = require("bcryptjs");
} catch (e) {
  try {
    bcrypt = require("bcrypt");
  } catch (e2) {
    bcrypt = null;
  }
}

function loadCandidates() {
  const possiblePaths = [
    path.join(process.cwd(), "data", "dat25_candidates.json"),
    path.join(process.cwd(), "src", "data", "dat25_candidates.json"),
    path.join(process.cwd(), "data", "candidates.json"),
    path.join(process.cwd(), "src", "data", "candidates.json")
  ];
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      try {
        const raw = fs.readFileSync(p, "utf-8");
        const list = JSON.parse(raw);
        if (Array.isArray(list) && list.length > 0) return list;
      } catch (err) {}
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
    const rawId = body.mobile || body.phone || body.identifier || body.arn || body.rollNo || body.username || "";
    const rawPwd = body.password ? String(body.password).trim() : "";

    const identifier = clean(rawId);
    if (!identifier) {
      return NextResponse.json(
        { success: false, ok: false, message: "Mobile number or ARN is required." },
        { status: 400 }
      );
    }

    const candidates = loadCandidates();
    const candidate = candidates.find((c: any) => {
      const cMobile = clean(c.mobile || c.phone);
      const cArn = clean(c.arn || c.rollNo || c.id);
      return cMobile === identifier || cArn === identifier;
    });

    if (!candidate) {
      return NextResponse.json(
        { success: false, ok: false, message: `No candidate found matching "${rawId}".` },
        { status: 404 }
      );
    }

    // Verify Password
    let isPasswordValid = false;
    if (rawPwd) {
      // 1. Check raw password against CSV password
      const csvPassword = String(candidate.password || "").trim();
      if (csvPassword && csvPassword.toLowerCase() === rawPwd.toLowerCase()) {
        isPasswordValid = true;
      }

      // 2. Check against DOB without spaces (e.g. 01Jan1990 or 01January1990)
      const dobNormalized = String(candidate.dob || "").replace(/\s+/g, "").toLowerCase();
      if (rawPwd.toLowerCase() === dobNormalized) {
        isPasswordValid = true;
      }

      // 3. Check bcrypt hash
      if (!isPasswordValid && candidate.passwordHash && bcrypt) {
        try {
          isPasswordValid = bcrypt.compareSync(rawPwd, candidate.passwordHash);
        } catch (e) {}
      }

      // 4. Default portal password check
      if (!isPasswordValid && (rawPwd === "dcbl@2025" || rawPwd === String(candidate.mobile).slice(-6))) {
        isPasswordValid = true;
      }
    } else {
      return NextResponse.json(
        { success: false, ok: false, message: "Password is required." },
        { status: 400 }
      );
    }

    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, ok: false, message: "Invalid password. Default password format is DDMonYYYY (e.g. 01Jan1990)." },
        { status: 401 }
      );
    }

    const candidateData = {
      id: candidate.arn || candidate.rollNo,
      arn: candidate.arn || candidate.rollNo,
      rollNo: candidate.arn || candidate.rollNo,
      name: candidate.name || candidate.fullName,
      fullName: candidate.name || candidate.fullName,
      mobile: candidate.mobile || candidate.phone,
      phone: candidate.mobile || candidate.phone,
      email: candidate.email,
      dob: candidate.dob || candidate.dateOfBirth,
      dateOfBirth: candidate.dob || candidate.dateOfBirth,
      mother: candidate.mother || candidate.motherName,
      motherName: candidate.mother || candidate.motherName,
      father: candidate.father || candidate.fatherName,
      fatherName: candidate.father || candidate.fatherName,
      hslc: candidate.hslc || candidate.hslcPassingYear,
      hslcPassingYear: candidate.hslc || candidate.hslcPassingYear,
      bengali: candidate.bengali || candidate.bengaliStudied || "NO",
      bengaliStudied: candidate.bengali || candidate.bengaliStudied || "NO",
      district: candidate.district || candidate.homeDistrict,
      homeDistrict: candidate.district || candidate.homeDistrict,
      state: candidate.state || candidate.homeState,
      homeState: candidate.state || candidate.homeState,
      centre: candidate.centre || candidate.examCentre,
      examCentre: candidate.centre || candidate.examCentre,
      venue: candidate.venue || candidate.examVenue,
      examVenue: candidate.venue || candidate.examVenue,
      session: candidate.session || "2025–2026",
      course: "Diploma in Bengali Language (DCBL)",
      status: "ACTIVE",
      role: "CANDIDATE"
    };

    const res = NextResponse.json({
      success: true,
      ok: true,
      status: "success",
      message: "Login successful.",
      candidate: candidateData,
      user: candidateData,
      data: candidateData
    });

    // Write all possible candidate session cookies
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
  } catch (err: any) {
    return NextResponse.json(
      { success: false, ok: false, message: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}