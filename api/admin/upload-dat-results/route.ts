/**src/app/api/admin/upload-dat-results/route.ts*/

import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = verifyAdminToken(req);
  if (!admin) return unauthorizedResponse("Unauthorized access");

  const results = store.getDatResults();
  const selectedCount = results.filter((r) =>
    String(r.status || r.result || "").toUpperCase().includes("SELECTED") &&
    !String(r.status || r.result || "").toUpperCase().includes("NOT")
  ).length;

  return NextResponse.json({
    success: true,
    count: results.length,
    selectedCount,
    results
  });
}

export async function POST(req: NextRequest) {
  const admin = verifyAdminToken(req);
  if (!admin) return unauthorizedResponse("Unauthorized access");

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const yearOfExam = (formData.get("yearOfExam") as string) || "2026";

    if (!file) {
      return NextResponse.json({ success: false, error: "No CSV file uploaded." }, { status: 400 });
    }

    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);

    if (lines.length <= 1) {
      return NextResponse.json({ success: false, error: "CSV file is empty or missing data rows." }, { status: 400 });
    }

    const parsed: any[] = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(",").map((p) => p.trim().replace(/^"|"$/g, ""));
      if (parts.length >= 2) {
        parsed.push({
          registrationNumber: parts[0] || "",
          fullName: parts[1] || "",
          mobile: parts[2] || "",
          email: parts[3] || "",
          status: parts[4] || "SELECTED",
          yearOfExam
        });
      }
    }

    store.saveDatResults(parsed);

    const selectedCount = parsed.filter((r) =>
      String(r.status || "").toUpperCase().includes("SELECTED") &&
      !String(r.status || "").toUpperCase().includes("NOT")
    ).length;

    return NextResponse.json({
      success: true,
      message: `DAT${yearOfExam} results published successfully (${parsed.length} total, ${selectedCount} selected)`,
      count: parsed.length,
      selectedCount
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to parse DAT CSV file." }, { status: 500 });
  }
}