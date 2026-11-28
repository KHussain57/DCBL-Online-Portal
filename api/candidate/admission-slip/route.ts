import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { renderTemplate } from "@/lib/template-engine";
import { formatUniversalDate } from "@/lib/date-utils";

/**
 * Admission Slip - printable proof of admission.
 *
 * Access pattern follows the existing semester admit card endpoint:
 * a class roll number is supplied as ?roll= and the slip is rendered from
 * admitted_students.json. No user input is ever reflected into error pages.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cleanKey = (value: unknown): string =>
  String(value ?? "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

function errorPage(title: string, message: string, status: number) {
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>${title}</title></head>
<body style="font-family:sans-serif;padding:50px;text-align:center;color:#1e293b;">
  <h2>${title}</h2>
  <p>${message}</p>
  <p style="font-size:13px;color:#64748b;">Check the roll number and try again, or contact the help desk.</p>
</body></html>`;
  return new NextResponse(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function GET(req: NextRequest) {
  try {
    const raw = (req.nextUrl.searchParams.get("roll") || "").trim();
    if (!raw) {
      return errorPage("Admission Slip", "A class roll number is required to open an admission slip.", 400);
    }

    const wanted = cleanKey(raw);
    const wantedPadded = wanted.padStart(5, "0");
    const wantedBare = wanted.replace(/^0+/, "");

    const students = store.getAdmittedStudents();
    const student = students.find((s) => {
      const key = cleanKey(s.classRollNumber || s.id);
      return (
        key === wanted ||
        key === wantedPadded ||
        key.replace(/^0+/, "") === wantedBare ||
        key.replace(/^0+/, "") === wanted
      );
    });

    if (!student) {
      return errorPage(
        "Admission Record Not Found",
        "No admitted student matches this roll number. Admission slips are available only after the admission list is uploaded by the office.",
        404
      );
    }

    const settings = store.getSettings();
    const sessionLabel =
      String(student.session || "").trim() || String(settings.academicSession || "");
    const issueDate = formatUniversalDate(new Date());
    const slipRef = `ADMS-${cleanKey(student.classRollNumber || student.id)}`;

    const html = renderTemplate("admission-slip", {
      SESSION_LABEL: sessionLabel || "-",
      SLIP_REF: slipRef,
      ISSUE_DATE: issueDate,
      CLASS_ROLL_NUMBER: String(student.classRollNumber || "-"),
      STUDENT_NAME: String(student.studentName || student.fullName || "-"),
      MOTHER_NAME: String(student.motherName || "-"),
      FATHER_NAME: String(student.fatherName || "-"),
      CENTRE_NAME: String(student.centerName || "-"),
      COURSE_NAME: String(student.courseName || "Diploma Course in Bengali Language (DCBL)"),
      ENROLLMENT_STATUS: String(student.enrollmentStatus || "ADMITTED"),
      HELPDESK_PHONE: String(settings.helpDeskPhone || "-"),
      HELPDESK_HOURS: String(settings.helpDeskHours || ""),
    });

    return new NextResponse(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch {
    return errorPage("Error Loading Admission Slip", "An internal error occurred.", 500);
  }
}