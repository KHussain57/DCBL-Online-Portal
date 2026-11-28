import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, unauthorizedResponse, readAdminPasswordHash } from "@/lib/admin-auth";

/**
 * Hardened admin setup endpoint.
 *
 * Removed vs. the previous version:
 *  - POST re-seeded the hard-coded "admin123" password (SEC-01);
 *  - calls to store.isAdminSeeded / store.seedAdmin, which never existed;
 *  - handlers referenced an undefined `req` (compile error).
 *
 * Now: admin-guarded configuration verification only - credentials are
 * provisioned exclusively via .env (Step2-Secrets.ps1).
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function adminConfigStatus() {
  const hash = readAdminPasswordHash();
  const isConfigured =
    hash.startsWith("$2a$") || hash.startsWith("$2b$") || hash.startsWith("$2y$");
  return { isConfigured, username: process.env.ADMIN_USERNAME || "admin@dcbl.edu.in" };
}

export async function GET(req: NextRequest) {
  const admin = verifyAdminToken(req);
  if (!admin) {
    return unauthorizedResponse("Unauthorized access");
  }
  return NextResponse.json({ success: true, ...adminConfigStatus() });
}

export async function POST(req: NextRequest) {
  const admin = verifyAdminToken(req);
  if (!admin) {
    return unauthorizedResponse("Unauthorized access");
  }
  const status = adminConfigStatus();
  if (!status.isConfigured) {
    return NextResponse.json(
      {
        success: false,
        error: "Administrator account is not configured. Set ADMIN_PASSWORD_HASH via Step2-Secrets.ps1.",
      },
      { status: 503 }
    );
  }
  return NextResponse.json({
    success: true,
    message: "Setup verified: administrator account is configured.",
    ...status,
  });
}