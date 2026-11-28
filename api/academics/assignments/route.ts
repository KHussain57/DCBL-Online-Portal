/**src/app/api/academics/assignments/route.ts*/

import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const list = [
      {
        id: "assign-1",
        title: "Semester I Home Assignment Sheet - Paper I & II",
        deadline: "15/March/2026",
        status: "Open",
        marks: 50,
        downloadUrl: "/dcbl-textbooks/Kapalkundala.pdf"
      },
      {
        id: "assign-2",
        title: "Semester II Home Assignment Sheet - Paper III & IV",
        deadline: "15/August/2026",
        status: "Open",
        marks: 50,
        downloadUrl: "/dcbl-textbooks/Kapalkundala.pdf"
      }
    ];

    return NextResponse.json({ success: true, count: list.length, assignments: list });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
