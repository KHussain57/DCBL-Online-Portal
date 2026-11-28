/**src/app/api/auth/verify/route.ts*/

import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

    if (!token) {
      return NextResponse.json({ success: false, valid: false, error: "Token missing" }, { status: 401 });
    }

    const payload: any = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ success: false, valid: false, error: "Session expired or invalid" }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      valid: true,
      user: payload,
    });
  } catch (e: any) {
    return NextResponse.json({ success: false, valid: false, error: e.message }, { status: 500 });
  }
}