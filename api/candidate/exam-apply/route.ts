import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { canApplyArrears, computeRollNumbers, SemExamApplication } from "@/lib/sem-exam-rules";
import { verifyToken } from "@/lib/auth";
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

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const identifier = (req.nextUrl.searchParams.get("identifier") || "").trim();
    let rollToFind = identifier;
    
    // If no roll number is queried, dynamically lookup from the logged in user's profile
    if (!rollToFind) {
      const studentProfile = store.getAdmittedStudents().find(
        (s) => String(s.mobile).replace(/\D/g, "") === String(decoded.mobile).replace(/\D/g, "")
      );
      if (studentProfile) {
        rollToFind = studentProfile.classRollNumber;
      }
    }

    if (!rollToFind) {
      return NextResponse.json({ success: false, found: false, error: "Please enter your Class Roll Number to access your form." });
    }

    const padded = rollToFind.padStart(5, "0");
    const student = store.getAdmittedStudents().find(
      (s) => s.classRollNumber === padded || s.classRollNumber === rollToFind
    );

    if (!student) {
      return NextResponse.json({ success: false, found: false, error: "Admitted student record not found." });
    }

    // Verify ownership
    const studentMobile = String(student.mobile || "").replace(/\D/g, "");
    const loggedMobile = String(decoded.mobile || "").replace(/\D/g, "");
    if (studentMobile !== loggedMobile) {
      return NextResponse.json({ success: false, found: false, error: "ACCESS DENIED: You are authorized to open only your own Semester Examination Form." }, { status: 403 });
    }

    const settings = store.getSemExamSettings();
    const apps = readApps().filter((a) => a.classRollNumber === student.classRollNumber);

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
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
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
      declarationAccepted
    } = body;

    if (!classRollNumber || !examType || !paymentUtr || !declarationAccepted) {
      return NextResponse.json({ error: "Please configure all selections, enter your UTR number, and accept the declaration." }, { status: 400 });
    }

    const paddedRoll = classRollNumber.toString().trim().padStart(5, "0");
    const student = store.getAdmittedStudents().find(
      (s) => s.classRollNumber === paddedRoll || s.classRollNumber === classRollNumber.toString().trim()
    );

    if (!student) {
      return NextResponse.json({ error: "Student profile not found in Admitted students registry." }, { status: 404 });
    }

    // Verify ownership
    const studentMobile = String(student.mobile || "").replace(/\D/g, "");
    const loggedMobile = String(decoded.mobile || "").replace(/\D/g, "");
    if (studentMobile !== loggedMobile) {
      return NextResponse.json({ error: "Access Denied: Action unauthorized." }, { status: 403 });
    }

    const settings = store.getSemExamSettings();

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
    if (primaryCentre.includes("SILCHAR")) examVenue = settings.venue_silchar_R || "Banga Bhawan, Silchar";
    else if (primaryCentre.includes("SRIBHUMI")) examVenue = settings.venue_sribhumi_R || "District Library Auditorium";
    else if (primaryCentre.includes("HAILAKANDI")) examVenue = settings.venue_hailakandi_R || "Women's College";
    else examVenue = "Banga Bhawan, Silchar";

    const nextSerial = (Number(settings.formSerialLast) || 0) + 1;
    const mm = (settings.semexamMonthR || "08").padStart(2, "0");
    const yyyy = settings.semexamYearR || "2027";
    const formNo = `SEMEXAMFORM-${mm}-${yyyy}-${String(nextSerial).padStart(4, "0")}`;

    const newApp: SemExamApplication = {
      id: `app-${Date.now()}`,
      formNo,
      regNo: student.regNo || student.registrationNumber || "",
      classRollNumber: student.classRollNumber,
      fullName: student.fullName || student.studentName || "Candidate",
      dateOfBirth: formatUniversalDate(student.dateOfBirth),
      motherName: student.motherName || "",
      fatherName: student.fatherName || "",
      mobile: student.mobile || "",
      email: student.email || "",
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
      photoUrl: "",
      declarationAccepted: true,
      status: "CONFIRMED",
      submissionDate: formatUniversalDate(new Date()),
    };

    const apps = readApps().filter((a) => a.classRollNumber !== student.classRollNumber);
    apps.unshift(newApp);
    writeApps(apps);
    store.updateSemExamSettings({ formSerialLast: nextSerial });

    return NextResponse.json({ success: true, message: "Examination Application submitted successfully.", application: newApp });
  } catch (e: any) {
    console.error("Exam Form POST failure:", e);
    return NextResponse.json({ error: e.message || "Submission Failure" }, { status: 500 });
  }
}
