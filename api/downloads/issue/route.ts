import { NextRequest, NextResponse } from "next/server";
import { recordDownload, applyForRecheck } from "@/lib/dcbl-downloads";
import { isValidCRN } from "@/lib/crn-validator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { classRollNumber, documentType, examChanceId, action } = body;

    const crn = (classRollNumber ?? "").trim();

    if (!crn || !documentType) {
      return NextResponse.json(
        { error: "classRollNumber and documentType are required" },
        { status: 400 }
      );
    }

    if (!isValidCRN(crn)) {
      return NextResponse.json(
        { error: "Invalid CRN format. Must be 5 digits: BBSSS (e.g., 10001)" },
        { status: 400 }
      );
    }

    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    const ua = request.headers.get("user-agent") ?? "unknown";

    if (action === "RECHECK_APPLY") {
      if (!examChanceId) {
        return NextResponse.json(
          { error: "examChanceId required for recheck" },
          { status: 400 }
        );
      }
      const result = await applyForRecheck(crn, Number(examChanceId), ip, ua);
      return NextResponse.json(result, {
        status: result.success ? 200 : 400,
      });
    }

    const result = await recordDownload(
      crn,
      documentType,
      examChanceId ? Number(examChanceId) : null,
      ip,
      ua
    );
    return NextResponse.json(result, {
      status: result.success ? 200 : 400,
    });
  } catch (error) {
    console.error("[API] Download issue error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}