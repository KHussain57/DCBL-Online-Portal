import { NextRequest, NextResponse } from "next/server";
import { demoStore, parseBengaliStrict } from "@/lib/demo-store";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mobile = searchParams.get("mobile") || searchParams.get("phone") || searchParams.get("arn") || "";

    if (!mobile) {
      return NextResponse.json({ error: "Mobile number or ARN is required" }, { status: 400 });
    }

    const candidate = demoStore.findCandidateByMobileOrArn(mobile);
    if (!candidate) {
      return NextResponse.json(
        {
          error: "Candidate not found. Please contact Help Desk at 70028 54548 (11 AM - 3 PM, Working Days) for assistance.",
          notFound: true,
        },
        { status: 404 }
      );
    }

    const bengaliVal =
      parseBengaliStrict(candidate.bengali) ??
      parseBengaliStrict(candidate.studiedBengali) ??
      parseBengaliStrict(candidate.studiedBengaliInClass10) ??
      "NO";

    const profile = {
      arn: candidate.arn,
      name: candidate.name || candidate.fullName,
      fullName: candidate.name || candidate.fullName,
      mobile: candidate.mobile || candidate.phone,
      email: candidate.email,
      dob: candidate.dob,
      mother: candidate.motherName || candidate.mother,
      motherName: candidate.motherName || candidate.mother,
      father: candidate.fatherName || candidate.father,
      fatherName: candidate.fatherName || candidate.father,
      hslc: candidate.hslcPassingYear || candidate.hslc,
      hslcPassingYear: candidate.hslcPassingYear || candidate.hslc,
      bengali: bengaliVal,
      studiedBengali: bengaliVal,
      studiedBengaliInClass10: bengaliVal === "YES",
      district: candidate.permanentDistrict || candidate.district,
      permanentDistrict: candidate.permanentDistrict || candidate.district,
      state: candidate.permanentState || candidate.state,
      permanentState: candidate.permanentState || candidate.state,
      centre: candidate.examCentre || candidate.centre,
      examCentre: candidate.examCentre || candidate.centre,
      venue: candidate.examVenue || candidate.venue,
      examVenue: candidate.examVenue || candidate.venue,
      session: candidate.session || "2025-2026",
      batch: candidate.batch || "Batch 9 (DAT25)",
      status: candidate.status || "REGISTERED",
      accountStatus: candidate.accountStatus || "PENDING",
      classRollNumber: candidate.classRollNumber || candidate.roll || "",
    };

    return NextResponse.json({ success: true, profile });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to load profile" }, { status: 500 });
  }
}