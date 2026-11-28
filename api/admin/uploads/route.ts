import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = verifyAdminToken(req);
  if (!admin) return unauthorizedResponse("Unauthorized access");

  const uploads = store.getUploads();
  return NextResponse.json({ success: true, uploads });
}

export async function POST(req: NextRequest) {
  const admin = verifyAdminToken(req);
  if (!admin) return unauthorizedResponse("Unauthorized access");

  try {
    const body = await req.json();
    const newDoc = store.addUpload(body);
    return NextResponse.json({ success: true, upload: newDoc });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || "Upload recording failed" }, { status: 500 });
  }
}