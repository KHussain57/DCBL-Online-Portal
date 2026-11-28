import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, unauthorizedResponse, readAdminPasswordHash } from "@/lib/admin-auth";

/**
 * Hardened admin seed endpoint.
 *
 * Removed vs. the previous version:
 *  - auto-seeding of the hard-coded "admin123" password (SEC-01);
 *  - calls to store.isAdminSeeded / store.seedAdmin, which never existed -
 *    every invocation failed with HTTP 500;
 *  - handlers referenced an undefined `req` (compile error).
 *
 * Now: verification only. No API route ever writes admin credentials; the
 * administrator account is configured exclusively through the .env variables
 * created by Step2-Secrets.ps1.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function adminConfigStatus() {
  const hash = readAdminPasswordHash();
  const isConfigured =
    hash.startsWith("$2a$") || hash.startsWith("$2b$") || hash.startsWith("$2y$");
  return {
    isConfigured,
    username: process.env.ADMIN_USERNAME || "admin@dcbl.edu.in",
  };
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
        error:
          "ADMIN_PASSWORD_HASH is not configured. Run Step2-Secrets.ps1 on the server - API routes never set credentials.",
      },
      { status: 503 }
    );
  }
  return NextResponse.json({
    success: true,
    message: "Administrator configuration verified.",
    ...status,
  });
}