import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { formatUniversalDate } from "@/lib/date-utils";
import { renderTemplate } from "@/lib/template-engine";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATA_DIR = path.join(process.cwd(), "data");
const SEM_APPS_FILE = path.join(DATA_DIR, "sem-exam-applications.json");

export async function GET(req: NextRequest) {
  try {
    const roll = (req.nextUrl.searchParams.get("roll") || "").trim();
    if (!roll) {
      return new NextResponse("Class Roll Number required", { status: 400 });
    }

    const paddedRoll = roll.padStart(5, "0");
    let apps: any[] = [];
    if (fs.existsSync(SEM_APPS_FILE)) {
      apps = JSON.parse(fs.readFileSync(SEM_APPS_FILE, "utf8") || "[]");
    }

    const app = apps.find(
      (a: any) => a.classRollNumber === paddedRoll || a.classRollNumber === roll
    );

    if (!app) {
      return new NextResponse(
        `<div style="font-family:sans-serif; padding:50px; text-align:center;">
          <h2>Semester Examination Application Not Found</h2>
          <p>No submitted examination application found for Roll #${paddedRoll}.</p>
        </div>`,
        { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    }

    const settings = store.getSemExamSettings();

    const html = renderTemplate("sem-admit-card", {
      SEM_EXAM_NAME: settings.semExamName || "Semester Examinations",
      CLASS_ROLL_NUMBER: app.classRollNumber,
      REG_NO: app.regNo,
      FULL_NAME: app.fullName,
      MOTHER_NAME: app.motherName || "—",
      FATHER_NAME: app.fatherName || "—",
      EXAM_TYPE: app.examType,
      PAPERS: app.regularPapers?.join(", ") || app.arrearsPapers?.join(", ") || "All Scheduled Papers",
      EXAM_CENTRE: app.examCentreRegular || app.examCentre || "SILCHAR",
      VENUE: app.examVenue || "Banga Bhawan, Silchar",
      EXAM_DATE_TIME: `${settings.semexamMonthR || "08"}/${settings.semexamYearR || "2027"}`,
      FORM_NO: app.formNo || "SEMEXAMFORM",
    });

    return new NextResponse(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (e: any) {
    return new NextResponse(`Error: ${e.message}`, { status: 500 });
  }
}