import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const regNo = req.nextUrl.searchParams.get("registrationNumber") || req.nextUrl.searchParams.get("regNo") || "";
  const destination = `/candidate/documents/dat-admit-card?arn=${encodeURIComponent(regNo)}`;
  return NextResponse.redirect(new URL(destination, req.url));
}