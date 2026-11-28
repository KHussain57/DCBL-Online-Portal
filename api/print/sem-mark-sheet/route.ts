import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { formatUniversalDate } from "@/lib/date-utils";
import { renderTemplate } from "@/lib/template-engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Rolls are stored in different shapes across data files (42, 00042,
// EX-REG-00042). Matching runs on the zero-stripped, text-uppercased form so
// every variant resolves to the same learner.
function sameRoll(a: unknown, b: unknown): boolean {
  const x = String(a || "").trim().toUpperCase().replace(/^0+/, "");
  const y = String(b || "").trim().toUpperCase().replace(/^0+/, "");
  if (!x || !y) return false;
  return x === y;
}

function fmtMark(n: unknown): string {
  if (n === undefined || n === null || n === "") return "-";
  return String(n);
}

export async function GET(req: NextRequest) {
  try {
    const roll = (req.nextUrl.searchParams.get("roll") || "").trim();
    if (!roll) {
      return new NextResponse("Class Roll Number required", { status: 400 });
    }
    const sem = req.nextUrl.searchParams.get("sem") === "2" ? "2" : "1";
    const regularCat = sem === "1" ? "1R" : "2R";
    const arrearsCat = sem === "1" ? "1A" : "2A";

    const results: any[] = store.getSemExamResults();
    const pool = results.filter(
      (r) =>
        (r.category === regularCat || r.category === arrearsCat) &&
        (sameRoll(r.classRollNumber, roll) || sameRoll(r.examRollNumber, roll))
    );

    if (pool.length === 0) {
      return new NextResponse(
        `<div style="font-family:sans-serif; padding:50px; text-align:center;">
          <h2>Semester Mark Sheet Not Found</h2>
          <p>No semester examination results were found for this roll number in the portal records.</p>
          <p>Check the roll number and the selected semester, then try again.</p>
        </div>`,
        { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    }

    // Prefer the REGULAR result; among equals take the most recent upload.
    pool.sort((a, b) => {
      const ra = a.category === regularCat ? 0 : 1;
      const rb = b.category === regularCat ? 0 : 1;
      if (ra !== rb) return ra - rb;
      return String(b.uploadedAt || "").localeCompare(String(a.uploadedAt || ""));
    });
    const rec = pool[0];

    const admitted: any = store
      .getAdmittedStudents()
      .find((s: any) => sameRoll(s.classRollNumber, roll));

    const apps: any[] = store.getExamApplications();
    const app: any = apps.find(
      (a: any) => sameRoll(a.classRollNumber, roll) || sameRoll(a.regularRoll, roll)
    );

    const settings: any = store.getSemExamSettings();
    const examName = settings.semExamName || "Semester Examinations";
    let examDate = String(settings.semExamDate || "").trim();
    if (!examDate && (settings.semexamMonthR || settings.semexamYearR)) {
      const month = String(settings.semexamMonthR || "").trim();
      const year = String(settings.semexamYearR || "").trim();
      examDate = month && year ? month + "/" + year : month || year;
    }

    const fullName = rec.fullName || (admitted && admitted.studentName) || "-";

    const html = renderTemplate(sem === "1" ? "sem1-mark-sheet" : "sem2-mark-sheet", {
      FULL_NAME: fullName,
      EXAM_ROLL_NUMBER: rec.examRollNumber || "-",
      ENROLMENT_NUMBER: (app && app.regNo) || "-",
      EXAM_NAME: examName,
      EXAM_DATE: examDate || "-",
      P1_ASSIGNMENT: fmtMark(rec.paper1Assignment),
      P1_THEORY: fmtMark(rec.paper1Theory),
      P1_TOTAL: fmtMark(rec.paper1Total),
      P2_ASSIGNMENT: fmtMark(rec.paper2Assignment),
      P2_THEORY: fmtMark(rec.paper2Theory),
      P2_TOTAL: fmtMark(rec.paper2Total),
      SEM_TOTAL: fmtMark(rec.semTotal),
      SEM_RESULT: rec.semResult || "-",
      DATE_OF_ISSUE: formatUniversalDate(new Date()),
    });

    return new NextResponse(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (e: any) {
    return new NextResponse(
      "Error: unable to render the mark sheet. Please try again.",
      { status: 500 }
    );
  }
}