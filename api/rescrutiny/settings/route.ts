/**
 * RSRE settings route - POST (admin): set/adjust the publication date of a
 * semester result. Deadlines derive automatically:
 *   apply window = publication + applyDays (15)
 *   office upload deadline = publication + applyDays + uploadDays
 *     (= the 31st day from publication when both are 15).
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import { savePublicationDate } from "@/lib/rescrutiny";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const admin = verifyAdminToken(req);
  if (!admin) return unauthorizedResponse("Unauthorized access");

  try {
    const body = (await req.json().catch(() => ({}))) as {
      semester?: string;
      publishedOn?: string;
    };
    const semester = String(body.semester || "").trim();
    if (semester !== "1" && semester !== "2") {
      return NextResponse.json(
        { success: false, error: "Semester must be 1 or 2." },
        { status: 400 }
      );
    }
    const publishedOn = String(body.publishedOn || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedOn)) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid publication date (YYYY-MM-DD)." },
        { status: 400 }
      );
    }
    const settings = await savePublicationDate(semester as "1" | "2", publishedOn);
    return NextResponse.json({ success: true, settings });
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not save the publication date." },
      { status: 500 }
    );
  }
}