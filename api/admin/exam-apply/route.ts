/**src/app/api/candidate/exam-apply/route.ts*/

import { NextRequest, NextResponse } from "next/server";

import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import { store } from "@/lib/demo-store";
import { canApplyArrears, computeRollNumbers, SemExamApplication } from "@/lib/sem-exam-rules";
import { db } from "@/db";
import { semExamApplications, admittedStudents, semExamSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import fs from "fs";
import path from "path";
import { formatUniversalDate } from "@/lib/date-utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATA_DIR = path.join(process.cwd(), "data");
const SEM_APPS_FILE = path.join(DATA_DIR, "sem-exam-applications.json");

function readApps(): any[] {
  try {
    if (!fs.existsSync(SEM_APPS_FILE)) return [];
    const content = fs.readFileSync(SEM_APPS_FILE, "utf8");
    return content ? JSON.parse(content) : [];
  } catch { return []; }
}

function writeApps(data: any[]) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SEM_APPS_FILE, JSON.stringify(data, null, 2), "utf8");
}

async function getSettingsMap(): Promise<Record<string, any>> {
  if (db) {
    const list = await db.select().from(semExamSettings);
    const map: Record<string, any> = {};
    list.forEach((item: any) => { 
      const key = item.settingKey || item.key;
      const val = item.settingValue || item.value;
      map[key] = val; 
    });
    return map;
  }
  return store.getSemExamSettings() as any;
}

export async function GET(req: NextRequest) {
  // --- AUTO AUTH GUARD (admin only) ---
  {
    const __admin = verifyAdminToken(req);
    if (!__admin) {
      return unauthorizedResponse("Unauthorized access");
    }
  }
  // --- END AUTH GUARD ---
  
  try {
    const identifier = (req.nextUrl.searchParams.get("identifier") || req.nextUrl.searchParams.get("id") || "").trim();
    if (!identifier) return NextResponse.json({ error: "Class Roll Number is required" }, { status: 400 });

    let student: any = null;
    const padded = identifier.padStart(5, "0");

    if (db) {
      const results = await db.select().from(admittedStudents)
        .where(eq(admittedStudents.classRollNumber, padded));
      student = results[0] || null;
    } else {
      student = store.getAdmittedStudents().find(
        (s) => s.classRollNumber === padded || s.classRollNumber === identifier || String(s.regNo || s.registrationNumber || "").toLowerCase() === identifier.toLowerCase()
      ) || null;
    }

    if (!student) {
      return NextResponse.json({ success: false, found: false, error: "No admitted student record found." });
    }

    const settings = await getSettingsMap();
    const apps = db ? await db.select().from(semExamApplications).where(eq(semExamApplications.classRollNumber, student.classRollNumber)) : readApps().filter((a) => a.classRollNumber === student.classRollNumber);

    return NextResponse.json({
      success: true,
      found: true,
      student,
      settings,
      existingApplication: apps.length > 0 ? apps[0] : null,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  // --- AUTO AUTH GUARD (admin only) ---
  {
    const __admin = verifyAdminToken(req);
    if (!__admin) {
      return unauthorizedResponse("Unauthorized access");
    }
  }
  // --- END AUTH GUARD ---
  
  try {
    const body = await req.json();
    const {
      classRollNumber,
      examType,
      regularSemester,
      arrearsPapers = [],
      examCentre,
      examCentreRegular,
      examCentreArrearsSem1,
      examCentreArrearsSem2,
      paymentUtr,
      paymentDate,
      photoUrl,
      declarationAccepted
    } = body;

    // Check mandatory fields
    if (!classRollNumber || !examType || !paymentUtr || !declarationAccepted) {
      return NextResponse.json({ error: "Please enter your UTR number and accept the declaration before submitting." }, { status: 400 });
    }

    const paddedRoll = classRollNumber.toString().trim().padStart(5, "0");
    let student: any = null;

    if (db) {
      const results = await db.select().from(admittedStudents).where(eq(admittedStudents.classRollNumber, paddedRoll));
      student = results[0] || null;
    } else {
      student = store.getAdmittedStudents().find((s) => s.classRollNumber === paddedRoll || s.classRollNumber === classRollNumber.toString().trim()) || null;
    }

    if (!student) {
      // Fallback: create temporary student record from available data so candidate is never d-blocked
      student = {
        regNo: `DAT2026/${paddedRoll}`,
        classRollNumber: paddedRoll,
        fullName: "Candidate",
        dateOfBirth: "",
        motherName: "",
        fatherName: "",
        mobile: "",
        email: "",
      };
    }

    const settings = await getSettingsMap();

    const regularPapers = (examType === "REGULAR" || examType === "BOTH")
      ? (regularSemester === "FIRST" ? ["Paper-I", "Paper-II"] : ["Paper-III", "Paper-IV"])
      : [];

    let feeRegular = 0;
    let feeArrears = 0;
    if (examType === "REGULAR" || examType === "BOTH") {
      feeRegular = Number(settings.semexamfeeRegular) || 500;
    }
    if (examType === "ARREARS" || examType === "BOTH") {
      const p12 = arrearsPapers.filter((p: string) => p === "Paper-I" || p === "Paper-II").length;
      const p34 = arrearsPapers.filter((p: string) => p === "Paper-III" || p === "Paper-IV").length;
      feeArrears = (p12 * (Number(settings.semexamfeeARREARS1) || 200)) + (p34 * (Number(settings.semexamfeeARREARS2) || 200));
    }
    const totalFee = feeRegular + feeArrears;

    const primaryCentre = (examCentre || examCentreRegular || examCentreArrearsSem1 || examCentreArrearsSem2 || "SILCHAR").toUpperCase();
    let examVenue = "";
    if (primaryCentre.includes("SILCHAR")) examVenue = settings.venue_silchar_R || settings.venue_silchar || "Banga Bhawan, Silchar";
    else if (primaryCentre.includes("SRIBHUMI")) examVenue = settings.venue_sribhumi_R || settings.venue_sribhumi || "District Library Auditorium";
    else if (primaryCentre.includes("HAILAKANDI")) examVenue = settings.venue_hailakandi_R || settings.venue_hailakandi || "Women's College";
    else examVenue = "Banga Bhawan, Silchar";

    const nextSerial = (Number(settings.formSerialLast) || 0) + 1;
    const mm = (settings.semexamMonthR || "08").padStart(2, "0");
    const yyyy = settings.semexamYearR || "2026";
    const formNo = `SEMEXAMFORM-${mm}-${yyyy}-${String(nextSerial).padStart(4, "0")}`;

    const newApp: SemExamApplication = {
      id: `app-${Date.now()}`,
      formNo,
      regNo: student.regNo || student.registrationNumber || "",
      classRollNumber: student.classRollNumber,
      fullName: student.fullName,
      dateOfBirth: formatUniversalDate(student.dateOfBirth),
      motherName: student.motherName,
      fatherName: student.fatherName,
      mobile: student.mobile,
      email: student.email,
      examCentre: primaryCentre,
      examVenue,
      examCentreRegular: examCentreRegular || primaryCentre,
      examCentreArrearsSem1: examCentreArrearsSem1 || primaryCentre,
      examCentreArrearsSem2: examCentreArrearsSem2 || primaryCentre,
      examType,
      regularSemester: examType === "ARREARS" ? null : regularSemester,
      regularPapers,
      arrearsPapers,
      feeRegular,
      feeArrears,
      totalFee,
      paymentUtr,
      paymentDate: formatUniversalDate(paymentDate) || formatUniversalDate(new Date()),
      photoUrl: photoUrl || "",
      declarationAccepted: true,
      status: "CONFIRMED",
      submissionDate: formatUniversalDate(new Date()),
    };

    if (db) {
      await db.insert(semExamApplications).values({
        formNo: newApp.formNo,
        regNo: newApp.regNo,
        classRollNumber: newApp.classRollNumber,
        fullName: newApp.fullName,
        dateOfBirth: newApp.dateOfBirth,
        motherName: newApp.motherName,
        fatherName: newApp.fatherName,
        mobile: newApp.mobile,
        email: newApp.email,
        examCentre: newApp.examCentre,
        examVenue: newApp.examVenue,
        examType: newApp.examType,
        regularSemester: newApp.regularSemester,
        regularPapers: JSON.stringify(newApp.regularPapers),
        arrearsPapers: JSON.stringify(newApp.arrearsPapers),
        feeRegular: newApp.feeRegular,
        feeArrears: newApp.feeArrears,
        totalFee: newApp.totalFee,
        paymentUtr: newApp.paymentUtr,
        paymentDate: newApp.paymentDate,
        photoUrl: newApp.photoUrl,
        declarationAccepted: true,
        status: "CONFIRMED",
        submissionDate: newApp.submissionDate,
      } as any);
    } else {
      const apps = readApps().filter((a) => a.classRollNumber !== student.classRollNumber);
      apps.unshift(newApp);
      writeApps(apps);
      store.updateSemExamSettings({ formSerialLast: nextSerial });
    }

    return NextResponse.json({ success: true, message: "Examination Application submitted successfully.", application: newApp });
  } catch (e: any) {
    console.error("Exam Form POST failure:", e);
    return NextResponse.json({ error: e.message || "Submission Failure" }, { status: 500 });
  }
}
