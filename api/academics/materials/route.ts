/**src/app/api/academics/materials/route.ts*/

import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const list = [
      {
        id: "mat-1",
        title: "Complete DCBL Program Syllabus Guide",
        category: "Syllabus",
        size: "340 KB",
        fileType: "pdf",
        downloadUrl: "/dcbl-syllabus.pdf"
      },
      {
        id: "mat-2",
        title: "Novel: Kapalkundala (কপালকুণ্ডলা) - Bankim Chandra",
        category: "Novel Study",
        size: "1.2 MB",
        fileType: "pdf",
        downloadUrl: "/dcbl-textbooks/Kapalkundala.pdf"
      }
    ];

    return NextResponse.json({ success: true, count: list.length, materials: list });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
