/**
 * RSRE download route - GET ?id=<application id>
 * Serves the re-evaluated mark sheet PDF. Authorization:
 *  - admin token (Bearer header), OR
 *  - the owning candidate (Bearer header OR ?token= query, matching the
 *    existing admit-card download pattern), matched by roll number.
 * The file lives under data/rescrutiny-uploads/ and is never publicly reachable.
 */

import { NextRequest, NextResponse } from "next/server";
import { promises as fsp } from "fs";
import { existsSync } from "fs";
import path from "path";
import { verifyToken } from "@/lib/auth";
import { verifyAdminToken } from "@/lib/admin-auth";
import { getRsreApplications, cleanRoll, RSRE_UPLOAD_DIR } from "@/lib/rescrutiny";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = verifyAdminToken(req);
  const authHeader = req.headers.get("authorization") || "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const queryToken = (req.nextUrl.searchParams.get("token") || "").trim();
  const payload = admin ? null : verifyToken(bearer || queryToken);

  if (!admin && !payload) {
    return NextResponse.json({ success: false, error: "Login required." }, { status: 401 });
  }

  try {
    const id = (req.nextUrl.searchParams.get("id") || "").trim();
    if (!/^RSRE-\d{4}-\d{4}$/.test(id)) {
      return NextResponse.json(
        { success: false, error: "A valid application reference is required." },
        { status: 400 }
      );
    }

    const all = await getRsreApplications();
    const app = all.find((a) => a.id === id);
    if (!app) {
      return NextResponse.json(
        { success: false, error: "Application not found." },
        { status: 404 }
      );
    }

    if (!admin) {
      const callerRoll = cleanRoll((payload as { id?: string | number }).id);
      const callerMobile = cleanRoll((payload as { mobile?: string }).mobile);
      const ownerRoll = cleanRoll(app.classRollNumber);
      const ownerMobile = cleanRoll(app.mobile);
      const owns =
        (ownerRoll && callerRoll && ownerRoll === callerRoll) ||
        (ownerMobile && callerMobile && ownerMobile === callerMobile);
      if (!owns) {
        return NextResponse.json(
          { success: false, error: "You are not authorized to download this document." },
          { status: 403 }
        );
      }
    }

    const filePath = path.join(RSRE_UPLOAD_DIR, id + ".pdf");
    if (!existsSync(filePath)) {
      return NextResponse.json(
        { success: false, error: "The re-evaluated mark sheet has not been uploaded yet." },
        { status: 404 }
      );
    }

    const buf = await fsp.readFile(filePath);
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(buf.length),
        "Content-Disposition":
          'attachment; filename="' + id + '_RE-EVALUATED-MARKSHEET.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Download failed. Please try again." },
      { status: 500 }
    );
  }
}