import { NextRequest, NextResponse } from "next/server";
import { store, SemExamResult } from "@/lib/demo-store";
import { verifyToken } from "@/lib/auth";
import { verifyAdminToken } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ── Frozen examination-roll helpers (formula frozen 2026-10-23) ──────────────
const EXAM_ROLL_REGEX = /^DCBL(0[1-9]|1[0-2])(20\d{2})([12])([RA])-\d{5}$/;

const CATEGORY_META: Record<string, { sem: "1" | "2"; letter: "R" | "A" }> = {
  "1R": { sem: "1", letter: "R" },
  "1A": { sem: "1", letter: "A" },
  "2R": { sem: "2", letter: "R" },
  "2A": { sem: "2", letter: "A" },
};

const VALID_CATEGORIES = Object.keys(CATEGORY_META);

// Mark caps per the office statement-of-marks table.
const MARK_CAPS: Record<string, number> = {
  paper1A: 20, paper1T: 80, paper1: 100,
  paper2A: 20, paper2T: 80, paper2: 100,
  paper3A: 25, paper3P: 75, paper3: 100,
  paper4A: 20, paper4T: 80, paper4: 100,
};

const PAPER_GROUPS: Array<{ total: string; parts: [string, string] }> = [
  { total: "paper1", parts: ["paper1A", "paper1T"] },
  { total: "paper2", parts: ["paper2A", "paper2T"] },
  { total: "paper3", parts: ["paper3A", "paper3P"] },
  { total: "paper4", parts: ["paper4A", "paper4T"] },
];

const COLUMN_ORDER = [
  "classRollNumber", "semExamRollNumber", "fullName",
  "paper1A", "paper1T", "paper1",
  "paper2A", "paper2T", "paper2",
  "paper3A", "paper3P", "paper3",
  "paper4A", "paper4T", "paper4",
  "grandTotal", "result",
] as const;

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

function isAdmin(req: NextRequest): boolean {
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const decoded = verifyToken(token);
  if (decoded && decoded.role === "admin") return true;
  return !!verifyAdminToken(req);
}

/** Minimal CSV line splitter honoring double-quoted cells. */
function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') { current += '"'; i++; }
        else inQuotes = false;
      } else current += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      cells.push(current.trim());
      current = "";
    } else current += ch;
  }
  cells.push(current.trim());
  return cells;
}

/** Server-side exam month/year per category, sourced from sem-exam-settings. */
function examSessionFor(category: string): { mm: string; yyyy: string } {
  const s = store.getSemExamSettings() as Record<string, any>;
  const meta = CATEGORY_META[category];
  const fallback = meta.letter === "R"
    ? { mm: "08", yyyy: "2027" }
    : { mm: "03", yyyy: "2027" };
  if (meta.letter === "R") {
    return { mm: String(s.semexamMonthR || fallback.mm).padStart(2, "0"), yyyy: String(s.semexamYearR || fallback.yyyy) };
  }
  if (category === "1A") {
    return { mm: String(s.semexamMonthA1 || fallback.mm).padStart(2, "0"), yyyy: String(s.semexamYearA1 || fallback.yyyy) };
  }
  return { mm: String(s.semexamMonthA2 || fallback.mm).padStart(2, "0"), yyyy: String(s.semexamYearA2 || fallback.yyyy) };
}

function deriveExamRoll(classRoll5: string, category: string): string {
  const meta = CATEGORY_META[category];
  const { mm, yyyy } = examSessionFor(category);
  return `DCBL${mm}${yyyy}${meta.sem}${meta.letter}-${classRoll5}`;
}

function toInt(value: string): number | null {
  const trimmed = String(value ?? "").trim();
  if (!/^\d+$/.test(trimmed)) return null;
  return parseInt(trimmed, 10);
}

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }
  const category = (req.nextUrl.searchParams.get("category") || "").trim();
  const stats = store.getSemExamResultStats();
  const results = category ? store.getSemExamResults(category) : store.getSemExamResults();
  return NextResponse.json({
    success: true,
    category: category || "ALL",
    data: results,
    stats: {
      total: results.length,
      passed: results.filter((r) => String(r.result).toUpperCase() === "PASS").length,
      failed: results.filter((r) => String(r.result).toUpperCase() === "FAIL").length,
    },
    allStats: stats,
  });
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const category = String(formData.get("category") || "").trim().toUpperCase();

    if (!file) {
      return NextResponse.json({ success: false, error: "No CSV file provided." }, { status: 400 });
    }
    if (!VALID_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { success: false, error: "Category must be one of 1R, 1A, 2R, 2A." },
        { status: 400 }
      );
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { success: false, error: "File too large (maximum 2 MB)." },
        { status: 400 }
      );
    }

    const text = (await file.text()).replace(/^\uFEFF/, "");
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      return NextResponse.json(
        { success: false, error: "CSV must contain a header row and at least one data row." },
        { status: 400 }
      );
    }

    // Skip header row when it is not a data row (contains no pure digit roll).
    let startIndex = 0;
    const firstCells = splitCsvLine(lines[0]);
    if (!/^\d{4,5}$/.test((firstCells[0] || "").trim())) startIndex = 1;

    const errors: string[] = [];
    const seenRolls = new Set<string>();
    const records: SemExamResult[] = [];
    const session = examSessionFor(category);
    const meta = CATEGORY_META[category];
    const baseStamp = Date.now();

    for (let i = startIndex; i < lines.length; i++) {
      const rowNo = i - startIndex + 1; // 1-based data row number
      const cells = splitCsvLine(lines[i]);
      if (cells.length < COLUMN_ORDER.length) {
        errors.push(`Row ${rowNo}: expected ${COLUMN_ORDER.length} columns, found ${cells.length}.`);
        continue;
      }
      const row: Record<string, string> = {};
      COLUMN_ORDER.forEach((col, idx) => { row[col] = (cells[idx] || "").trim(); });

      // 1. Class roll: digits only (4-5), Excel leading-zero recovery, padded to 5.
      const rollDigits = row.classRollNumber.replace(/\D/g, "");
      if (rollDigits.length < 4 || rollDigits.length > 5) {
        errors.push(`Row ${rowNo}: Class Roll Number "${row.classRollNumber}" must be 4-5 digits.`);
        continue;
      }
      const roll5 = rollDigits.padStart(5, "0");
      if (seenRolls.has(roll5)) {
        errors.push(`Row ${rowNo}: duplicate Class Roll Number ${roll5} within this CSV.`);
        continue;
      }
      seenRolls.add(roll5);

      // 2. Full name.
      const fullName = row.fullName.replace(/^"|"$/g, "").trim();
      if (!fullName) {
        errors.push(`Row ${rowNo}: Full Name is required.`);
        continue;
      }

      // 3. Marks: integer, within caps, and paper totals must equal A+T/P.
      const marks: Record<string, number> = {};
      let markError = "";
      for (const col of COLUMN_ORDER) {
        if (col === "classRollNumber" || col === "semExamRollNumber" || col === "fullName" || col === "result") continue;
        const value = toInt(row[col]);
        if (value === null) {
          markError = `Row ${rowNo}: ${col} must be a whole number (got "${row[col]}").`;
          break;
        }
        const cap = col === "grandTotal" ? 400 : MARK_CAPS[col];
        if (value < 0 || value > cap) {
          markError = `Row ${rowNo}: ${col} value ${value} is outside the permitted range 0-${cap}.`;
          break;
        }
        marks[col] = value;
      }
      if (markError) { errors.push(markError); continue; }

      let groupError = "";
      for (const group of PAPER_GROUPS) {
        const sum = group.parts.reduce((acc, p) => acc + (marks[p] || 0), 0);
        if (marks[group.total] !== sum) {
          groupError = `Row ${rowNo}: ${group.total} (${marks[group.total]}) does not equal ${group.parts.join(" + ")} (${sum}).`;
          break;
        }
      }
      if (groupError) { errors.push(groupError); continue; }

      const grandSum = PAPER_GROUPS.reduce((acc, g) => acc + (marks[g.total] || 0), 0);
      if (marks.grandTotal !== grandSum) {
        errors.push(`Row ${rowNo}: grandTotal (${marks.grandTotal}) does not equal the sum of the four paper totals (${grandSum}).`);
        continue;
      }

      // 4. Result: exactly PASS or FAIL.
      const result = row.result.toUpperCase();
      if (result !== "PASS" && result !== "FAIL") {
        errors.push(`Row ${rowNo}: result must be PASS or FAIL (got "${row.result}").`);
        continue;
      }

      // 5. Exam roll: validate when provided, otherwise derive from frozen formula.
      let examRoll = row.semExamRollNumber.toUpperCase();
      if (examRoll) {
        if (!EXAM_ROLL_REGEX.test(examRoll)) {
          errors.push(`Row ${rowNo}: Exam Roll "${examRoll}" does not match the 18-character formula DCBL+MM+YYYY+Sem+R/A-5digits.`);
          continue;
        }
        if (examRoll.charAt(10) !== meta.sem || examRoll.charAt(11) !== meta.letter) {
          errors.push(`Row ${rowNo}: Exam Roll "${examRoll}" semester/category characters do not match category ${category}.`);
          continue;
        }
        const embeddedRoll = examRoll.slice(13);
        if (embeddedRoll !== roll5) {
          errors.push(`Row ${rowNo}: Exam Roll "${examRoll}" ends with class roll ${embeddedRoll}, expected ${roll5}.`);
          continue;
        }
      } else {
        examRoll = deriveExamRoll(roll5, category);
      }

      records.push({
        id: baseStamp + rowNo,
        category: category as SemExamResult["category"],
        classRollNumber: roll5,
        semExamRollNumber: examRoll,
        fullName: fullName.toUpperCase(),
        paper1A: marks.paper1A, paper1T: marks.paper1T, paper1: marks.paper1,
        paper2A: marks.paper2A, paper2T: marks.paper2T, paper2: marks.paper2,
        paper3A: marks.paper3A, paper3P: marks.paper3P, paper3: marks.paper3,
        paper4A: marks.paper4A, paper4T: marks.paper4T, paper4: marks.paper4,
        grandTotal: marks.grandTotal,
        result: result as "PASS" | "FAIL",
        examMonth: session.mm,
        examYear: session.yyyy,
        uploadedAt: `${session.mm}/${session.yyyy}`,
      });
    }

    if (errors.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Upload rejected - ${errors.length} problem${errors.length > 1 ? "s" : ""} found. Nothing was saved.`,
          problems: errors.slice(0, 50),
        },
        { status: 400 }
      );
    }
    if (records.length === 0) {
      return NextResponse.json(
        { success: false, error: "No data rows found in the CSV." },
        { status: 400 }
      );
    }

    store.upsertSemExamResults(category, records);
    const stats = store.getSemExamResultStats();

    return NextResponse.json({
      success: true,
      message: `Uploaded ${records.length} ${category} result record${records.length > 1 ? "s" : ""} successfully. Examination rolls generated for ${session.mm}/${session.yyyy}.`,
      imported: records.length,
      category,
      data: store.getSemExamResults(category),
      stats: {
        total: records.length,
        passed: records.filter((r) => r.result === "PASS").length,
        failed: records.filter((r) => r.result === "FAIL").length,
      },
      allStats: stats,
    });
  } catch (err: any) {
    console.error("[sem-exam-results] POST failed:", err?.message || err);
    return NextResponse.json({ success: false, error: "Server error while processing the CSV." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }
  const category = (req.nextUrl.searchParams.get("category") || "").trim().toUpperCase();
  if (!VALID_CATEGORIES.includes(category)) {
    return NextResponse.json(
      { success: false, error: "Category query parameter must be one of 1R, 1A, 2R, 2A." },
      { status: 400 }
    );
  }
  store.clearSemExamResults(category);
  return NextResponse.json({ success: true, message: `${category} results cleared.` });
}
