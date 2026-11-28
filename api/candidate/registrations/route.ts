/**src/app/api/candidate/registrations/route.ts*/

import { NextRequest, NextResponse } from "next/server";
import { formatUniversalDate } from "@/lib/date-utils";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REG_FILE = path.join(process.cwd(), "data", "registrations.json");

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mobile = (searchParams.get("mobile") || "").trim();

    let allRegs: any[] = [];
    if (fs.existsSync(REG_FILE)) {
      try {
        allRegs = JSON.parse(fs.readFileSync(REG_FILE, "utf8") || "[]");
      } catch {}
    }

    const filtered = mobile
      ? allRegs.filter((r: any) => String(r.mobile || r.phone || "").trim() === mobile)
      : allRegs;

    const formatted = filtered.map((r: any) => ({
      ...r,
      dateOfBirth: formatUniversalDate(r.dateOfBirth),
      paymentDate: formatUniversalDate(r.paymentDate),
      submittedAt: formatUniversalDate(r.submittedAt),
      status: "CONFIRMED",
    }));

    return NextResponse.json({
      success: true,
      registrations: formatted,
      count: formatted.length,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}