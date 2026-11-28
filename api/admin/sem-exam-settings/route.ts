import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminToken } from '@/lib/admin-auth';
import { verifyToken } from '@/lib/auth';
import { store } from '@/lib/demo-store';

/**
 * GET is read-only semester-exam configuration (no personal data).
 * Admins get full access; logged-in candidates may read it so the candidate
 * examination form shows the official titles, months, fees and venues.
 * POST (writes) remain admin-only.
 */
function readerIdentity(req: NextRequest): "admin" | "candidate" | null {
  const admin = verifyAdminToken(req);
  if (admin) return "admin";
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const decoded = verifyToken(token);
  if (decoded) return decoded.role === "admin" ? "admin" : "candidate";
  return null;
}

export async function GET(req: NextRequest) {
  if (!readerIdentity(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }
  const settings = store.getSemExamSettings();
  return NextResponse.json({ success: true, settings });
}

export async function POST(req: NextRequest) {
  if (!verifyAdminToken(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }
  try {
    const body = await req.json();
    let updated;

    // Safely parse { key, value } destructure format sent by frontend
    if (body.key !== undefined && body.value !== undefined) {
      updated = store.updateSemExamSettings({ [body.key]: body.value });
    } else {
      updated = store.updateSemExamSettings(body);
    }

    return NextResponse.json({ success: true, settings: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Server error' }, { status: 500 });
  }
}
