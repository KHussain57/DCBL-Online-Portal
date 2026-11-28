/**
 * RSRE upload route - POST (admin): upload the re-evaluated mark sheet PDF
 * for one application. Re-uploading replaces the stored file (fix-wrong-PDF).
 *
 * Accepts multipart/form-data: appId + file (PDF only, max 5 MB, %PDF magic
 * bytes verified). Stored outside /public so it can ONLY be fetched through
 * the authorized download route.
 */

import { NextRequest, NextResponse } from "next/server";
import { promises as fsp } from "fs";
import path from "path";
import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import { getRsreApplications, saveRsreApplications, RSRE_UPLOAD_DIR } from "@/lib/rescrutiny";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PDF_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const admin = verifyAdminToken(req);
  if (!admin) return unauthorizedResponse("Unauthorized access");

  try {
    const form = await req.formData();
    const appId = String(form.get("appId") || "").trim();
    const file = form.get("file") as File | null;

    if (!appId || !/^RSRE-\d{4}-\d{4}$/.test(appId)) {
      return NextResponse.json(
        { success: false, error: "A valid application reference is required." },
        { status: 400 }
      );
    }
    if (!file) {
      return NextResponse.json(
        { success: false, error: "Please choose the re-evaluated mark sheet PDF." },
        { status: 400 }
      );
    }
    const nameOk = /\.pdf$/i.test(file.name || "");
    const typeOk = String(file.type || "").toLowerCase() === "application/pdf";
    if (!nameOk && !typeOk) {
      return NextResponse.json(
        { success: false, error: "Only PDF files are accepted." },
        { status: 400 }
      );
    }
    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        { success: false, error: "File too large. Maximum size is 5 MB." },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.length < 4 || bytes.subarray(0, 4).toString("ascii") !== "%PDF") {
      return NextResponse.json(
        { success: false, error: "This file is not a valid PDF document." },
        { status: 400 }
      );
    }

    const all = await getRsreApplications();
    const idx = all.findIndex((a) => a.id === appId);
    if (idx < 0) {
      return NextResponse.json(
        { success: false, error: "Application not found." },
        { status: 404 }
      );
    }

    await fsp.mkdir(RSRE_UPLOAD_DIR, { recursive: true });
    const target = path.join(RSRE_UPLOAD_DIR, appId + ".pdf");
    const tmp = path.join(RSRE_UPLOAD_DIR, "." + appId + ".pdf.tmp");
    await fsp.writeFile(tmp, bytes);
    await fsp.rename(tmp, target);

    const replacing = all[idx].status === "MARKSHEET-UPLOADED";
    all[idx] = {
      ...all[idx],
      status: "MARKSHEET-UPLOADED",
      processedAt: new Date().toISOString(),
      marksheetFileName: String(file.name || appId + ".pdf").slice(0, 200),
      marksheetSize: bytes.length,
    };
    await saveRsreApplications(all);

    return NextResponse.json({
      success: true,
      replaced: replacing,
      application: all[idx],
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Upload failed. Please try again." },
      { status: 500 }
    );
  }
}