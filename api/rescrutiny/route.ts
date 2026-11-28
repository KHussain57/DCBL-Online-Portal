/**
 * RSRE main route - GET role-aware listing.
 *
 * Admin token  -> settings + all applications + window info.
 * Candidate token -> own applications + window info (roll resolved from the
 * JWT mobile via admitted-students; falls back to an explicit ?roll= query,
 * mirroring the portal's existing roll-keyed results lookup).
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import {
  getRsreSettings,
  getRsreApplications,
  windowFor,
  findAdmitted,
  findSemResultsByRoll,
} from "@/lib/rescrutiny";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = verifyAdminToken(req);
  const authHeader = req.headers.get("authorization") || "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const payload = admin ? null : verifyToken(bearer);

  if (!admin && !payload) {
    return unauthorizedResponse("Login required.");
  }

  try {
    const settings = await getRsreSettings();
    const windows = [windowFor("1", settings), windowFor("2", settings)];
    const all = await getRsreApplications();

    if (admin) {
      return NextResponse.json({
        success: true,
        role: "admin",
        settings,
        windows,
        applications: all,
        stats: {
          total: all.length,
          applied: all.filter((a) => a.status === "APPLIED").length,
          uploaded: all.filter((a) => a.status === "MARKSHEET-UPLOADED").length,
        },
      });
    }

    // Candidate branch: resolve the caller's class roll.
    let roll = "";
    let studentName = String((payload as { name?: string }).name || "").trim();
    let regNo = "";
    const mobile = String((payload as { mobile?: string }).mobile || "").trim();
    const admitted = mobile ? await findAdmitted({ mobile }) : null;
    if (admitted && admitted.classRollNumber) {
      roll = String(admitted.classRollNumber);
      regNo = String(admitted.regNo || "");
      if (!studentName) studentName = String(admitted.fullName || admitted.studentName || "");
    } else {
      const q = (req.nextUrl.searchParams.get("roll") || "").trim();
      if (q) roll = q;
    }

    if (!roll) {
      return NextResponse.json({
        success: true,
        role: "candidate",
        needsRoll: true,
        windows,
        applications: [],
      });
    }

    const mine = all.filter(
      (a) => String(a.classRollNumber).trim().toUpperCase() === roll.toUpperCase()
    );
    const results = await findSemResultsByRoll(roll);

    return NextResponse.json({
      success: true,
      role: "candidate",
      needsRoll: false,
      student: { classRollNumber: roll, name: studentName, regNo },
      windows,
      results,
      applications: mine,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not load re-scrutiny data." },
      { status: 500 }
    );
  }
}