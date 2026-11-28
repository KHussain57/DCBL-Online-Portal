import { NextRequest, NextResponse } from "next/server";
import { getDownloadStatus } from "@/lib/dcbl-downloads";
import { isValidCRN } from "@/lib/crn-validator";

export async function GET(request: NextRequest) {
  try {
    const crn = request.nextUrl.searchParams.get("classRollNumber")?.trim() ?? "";

    if (!crn) {
      return NextResponse.json(
        { error: "classRollNumber is required" },
        { status: 400 }
      );
    }

    if (!isValidCRN(crn)) {
      return NextResponse.json(
        { error: "Invalid CRN format. Must be 5 digits: BBSSS (e.g., 10001)" },
        { status: 400 }
      );
    }

    const status = await getDownloadStatus(crn);
    return NextResponse.json({ success: true, data: status });
  } catch (error) {
    console.error("[API] Download status error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}