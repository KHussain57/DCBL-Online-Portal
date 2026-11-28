import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CATEGORY_META: Record<string, { name: string; type: "REGULAR" | "ARREARS" }> = {
  "1R": { name: "First Semester REGULAR Examination", type: "REGULAR" },
  "1A": { name: "First Semester ARREARS Examination", type: "ARREARS" },
  "2R": { name: "Second Semester REGULAR Examination", type: "REGULAR" },
  "2A": { name: "Second Semester ARREARS Examination", type: "ARREARS" },
};

export async function GET(req: NextRequest) {
  try {
    const roll = req.nextUrl.searchParams.get("roll");
    if (!roll) return NextResponse.json({ success: false, error: "Class Roll Number required." }, { status: 400 });

    const records = store.findSemExamResultsByRoll(roll);
    if (!records || records.length === 0) {
      return NextResponse.json({ success: true, published: true, found: false, message: "No semester examination results found for this roll number." });
    }

    const admitted = store.findAdmittedByRoll(roll);
    const semSettings = store.getSemExamSettings() as any;

    const enriched = records.map((r) => {
      const legacy = r as Record<string, unknown>;
      const meta = CATEGORY_META[r.category] || { name: "Semester Examination", type: "REGULAR" };
      let examDate = "";
      if (r.category === "1R") examDate = semSettings.semexamDateR || "15 August 2027";
      else if (r.category === "1A") examDate = semSettings.semexamDateA1 || "15 August 2027";
      else if (r.category === "2R") examDate = semSettings.semexamDateR || "15 August 2027";
      else if (r.category === "2A") examDate = semSettings.semexamDateA2 || "15 August 2027";
      return {
        ...r,
        // Display aliases: the candidate dashboard reads examRollNumber /
        // semResult / yearOfExam, while the 4-paper store shape stores
        // semExamRollNumber / result / examYear.
        examRollNumber: String(r.semExamRollNumber || legacy.examRollNumber || ""),
        semResult: String(r.result || legacy.semResult || "").toUpperCase(),
        yearOfExam: String(r.examYear || legacy.yearOfExam || ""),
        examName: meta.name,
        examCategoryType: meta.type,
        examDate,
      };
    });

    return NextResponse.json({
      success: true,
      published: true,
      found: true,
      student: {
        name: admitted?.studentName || admitted?.fullName || records[0].fullName || "Candidate",
        classRollNumber: roll.toUpperCase().trim()
      },
      results: enriched
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: "Error fetching semester exam results." }, { status: 500 });
  }
}
