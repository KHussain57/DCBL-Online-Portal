/**
 * RSRE apply route - POST: a candidate applies for Re-Scrutiny /
 * Re-Evaluation / Re-Examination of a published semester result.
 *
 * Rules enforced server-side:
 *  - valid candidate login (Bearer JWT);
 *  - the concerned semester result must have a publication date set;
 *  - today must be within 15 days of publication (apply window);
 *  - a published result row must exist for that roll + semester;
 *  - one application per roll + semester (repeat attempt returns the
 *    existing application id, HTTP 409).
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { unauthorizedResponse } from "@/lib/admin-auth";
import {
  getRsreSettings,
  getRsreApplications,
  saveRsreApplications,
  nextApplicationId,
  windowFor,
  findAdmitted,
  findSemResultsByRoll,
  semesterOfCategory,
  cleanRoll,
  todayISO,
  RsreApplication,
  RsreType,
} from "@/lib/rescrutiny";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_TYPES: RsreType[] = ["RE-SCRUTINY", "RE-EVALUATION", "RE-EXAMINATION"];

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization") || "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const payload = verifyToken(bearer);
  if (!payload) return unauthorizedResponse("Login required.");

  try {
    const body = (await req.json().catch(() => ({}))) as {
      semester?: string;
      type?: string;
      papers?: string;
      classRollNumber?: string;
    };

    const semester = String(body.semester || "").trim();
    if (semester !== "1" && semester !== "2") {
      return NextResponse.json(
        { success: false, error: "Please choose First or Second Semester." },
        { status: 400 }
      );
    }
    const type = String(body.type || "").trim().toUpperCase() as RsreType;
    if (!ALLOWED_TYPES.includes(type)) {
      return NextResponse.json(
        { success: false, error: "Please choose Re-Scrutiny, Re-Evaluation or Re-Examination." },
        { status: 400 }
      );
    }
    const papers = String(body.papers || "").trim().slice(0, 300);

    // Resolve the caller's roll (admitted record by mobile, else explicit).
    const mobile = String((payload as { mobile?: string }).mobile || "").trim();
    let roll = "";
    let studentName = String((payload as { name?: string }).name || "").trim();
    let regNo = "";
    const admitted = mobile ? await findAdmitted({ mobile }) : null;
    if (admitted && admitted.classRollNumber) {
      roll = String(admitted.classRollNumber);
      regNo = String(admitted.regNo || "");
      if (!studentName) studentName = String(admitted.fullName || admitted.studentName || "");
    }
    if (!roll && body.classRollNumber) roll = String(body.classRollNumber).trim();
    if (!roll) {
      return NextResponse.json(
        { success: false, error: "Class Roll Number could not be determined. Please enter it." },
        { status: 400 }
      );
    }
    if (!studentName) studentName = "Candidate";

    const settings = await getRsreSettings();
    const win = windowFor(semester as "1" | "2", settings);
    if (win.neverOpened) {
      return NextResponse.json(
        { success: false, error: "The result publication date has not been announced yet." },
        { status: 400 }
      );
    }
    if (!win.applyOpen) {
      return NextResponse.json(
        {
          success: false,
          error:
            "The application window closed on " +
            win.applyDeadline +
            " (15 days from result publication).",
        },
        { status: 400 }
      );
    }

    const rows = await findSemResultsByRoll(roll);
    const mine = rows.filter((r) => semesterOfCategory(String(r.category || "")) === semester);
    if (mine.length === 0) {
      return NextResponse.json(
        { success: false, error: "No published result found for this roll in the selected semester." },
        { status: 404 }
      );
    }
    const category =
      mine.map((r) => String(r.category || "").toUpperCase()).find((c) => c === semester + "R") ||
      String(mine[0].category || semester + "R").toUpperCase();

    const all = await getRsreApplications();
    const existing = all.find(
      (a) =>
        cleanRoll(a.classRollNumber) === cleanRoll(roll) &&
        String(a.semester) === semester &&
        String(a.status) !== "REJECTED"
    );
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          duplicate: true,
          applicationId: existing.id,
          error:
            "An application (Ref " +
            existing.id +
            ") already exists for this semester. Use that reference for all follow-up.",
        },
        { status: 409 }
      );
    }

    const app: RsreApplication = {
      id: nextApplicationId(all),
      classRollNumber: roll,
      regNo,
      studentName,
      mobile,
      semester: semester as "1" | "2",
      category,
      type,
      papers: papers || undefined,
      status: "APPLIED",
      appliedAt: new Date().toISOString(),
      processedAt: null,
      publishedOn: win.publishedOn,
      applyDeadline: win.applyDeadline,
      uploadDeadline: win.uploadDeadline,
    };

    all.push(app);
    await saveRsreApplications(all);

    return NextResponse.json({ success: true, application: app, serverDate: todayISO() });
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not submit the application. Please try again." },
      { status: 500 }
    );
  }
}