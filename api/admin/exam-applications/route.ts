import { NextRequest, NextResponse } from "next/server";

import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import fs from "fs";
import path from "path";
import { formatUniversalDate } from "@/lib/date-utils";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATA_DIR = path.join(process.cwd(), "data");
const SEM_APPS_FILE = path.join(DATA_DIR, "sem-exam-applications.json");

function readApps(): any[] {
  try {
    if (!fs.existsSync(SEM_APPS_FILE)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(SEM_APPS_FILE, "[]", "utf8");
      return [];
    }
    const content = fs.readFileSync(SEM_APPS_FILE, "utf8");
    return content ? JSON.parse(content) : [];
  } catch {
    return [];
  }
}

function writeApps(data: any[]) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SEM_APPS_FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function GET(req: NextRequest) {
  // --- AUTO AUTH GUARD (admin only) ---
  {
    const __admin = verifyAdminToken(req);
    if (!__admin) {
      return unauthorizedResponse("Unauthorized access");
    }
  }
  // --- END AUTH GUARD ---
  
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const decoded = verifyToken(token);
    
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const list = readApps();
    const formatted = list.map((app: any) => ({
      ...app,
      status: app.status || "CONFIRMED",
      dateOfBirth: formatUniversalDate(app.dateOfBirth),
      paymentDate: formatUniversalDate(app.paymentDate),
      submissionDate: formatUniversalDate(app.submissionDate),
    }));
    return NextResponse.json({ success: true, applications: formatted, count: formatted.length });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  // --- AUTO AUTH GUARD (admin only) ---
  {
    const __admin = verifyAdminToken(req);
    if (!__admin) {
      return unauthorizedResponse("Unauthorized access");
    }
  }
  // --- END AUTH GUARD ---
  
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const decoded = verifyToken(token);
    
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { id, status = "APPROVED" } = body;
    const apps = readApps();
    const idx = apps.findIndex((a: any) => a.id === id);
    if (idx < 0) return NextResponse.json({ error: "Application not found" }, { status: 404 });
    
    apps[idx].status = status;
    writeApps(apps);
    return NextResponse.json({ success: true, application: apps[idx] });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
