import { NextRequest, NextResponse } from "next/server";

import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import { store } from "@/lib/demo-store";
import { formatUniversalDate } from "@/lib/date-utils";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATA_DIR = path.join(process.cwd(), "data");
const RESULTS_FILE = path.join(DATA_DIR, "exam-results.json");

function readJSON<T>(file: string, fallback: T): T {
  try {
    if (!fs.existsSync(file)) return fallback;
    const c = fs.readFileSync(file, "utf8");
    return c ? JSON.parse(c) : fallback;
  } catch { return fallback; }
}

function writeJSON(file: string, data: unknown) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

function smartParse(text: string): string[][] {
  let clean = text.replace(/^\uFEFF/, "").trim();
  const firstLine = clean.split(/\r?\n/)[0] || "";
  let delim = ",";
  if (firstLine.includes(";")) delim = ";";
  else if (firstLine.includes("\t")) delim = "\t";
  return clean.split(/\r?\n/).filter((l) => l.trim()).map((line) => {
    const row: string[] = [];
    let cur = "";
    let inQ = false;
    for (const ch of line) {
      if (ch === '"') inQ = !inQ;
      else if (ch === delim && !inQ) { row.push(cur.trim()); cur = ""; }
      else cur += ch;
    }
    row.push(cur.trim());
    return row;
  });
}

function gradeFromMarks(total: number, maxTotal: number): string {
  const pct = (total / maxTotal) * 100;
  if (pct >= 75) return "A+";
  if (pct >= 60) return "A";
  if (pct >= 50) return "B+";
  if (pct >= 40) return "B";
  if (pct >= 30) return "C";
  return "F";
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
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "CSV file required" }, { status: 400 });

    const text = await file.text();
    const rows = smartParse(text);
    if (rows.length < 2) return NextResponse.json({ error: "CSV needs header + data" }, { status: 400 });

    const headers = rows[0].map((h) => h.trim().toLowerCase());
    const idx = (names: string[]) => {
      for (const n of names) {
        const i = headers.findIndex((h) => h.includes(n));
        if (i >= 0) return i;
      }
      return -1;
    };

    const iRoll = idx(["roll", "classroll"]);
    const iName = idx(["name", "fullname"]);
    const iP1 = idx(["paper-i", "paper1", "paper i"]);
    const iP2 = idx(["paper-ii", "paper2", "paper ii"]);
    const iP3 = idx(["paper-iii", "paper3", "paper iii"]);
    const iP4 = idx(["paper-iv", "paper4", "paper iv"]);

    if (iRoll < 0) return NextResponse.json({ error: "CSV must have Class Roll Number column" }, { status: 400 });

    const admitted = store.getAdmittedStudents();
    const results: any[] = [];
    const semApps = readJSON<any[]>(path.join(DATA_DIR, "sem-exam-applications.json"), []);
    const PASS_MARK = 30;

    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      const roll = (row[iRoll] || "").replace(/\D/g, "").padStart(5, "0");
      if (!roll) continue;

      const p1 = iP1 >= 0 ? parseInt(row[iP1]) || 0 : 0;
      const p2 = iP2 >= 0 ? parseInt(row[iP2]) || 0 : 0;
      const p3 = iP3 >= 0 ? parseInt(row[iP3]) || 0 : 0;
      const p4 = iP4 >= 0 ? parseInt(row[iP4]) || 0 : 0;
      const total = p1 + p2 + p3 + p4;
      const maxTotal = 400;
      const grade = gradeFromMarks(total, maxTotal);
      const allPass = p1 >= PASS_MARK && p2 >= PASS_MARK && p3 >= PASS_MARK && p4 >= PASS_MARK;
      const status = allPass && total >= 120 ? "PASS" : "FAIL";
      const student = admitted.find((s) => String(s.classRollNumber).replace(/\D/g, "").padStart(5, "0") === roll);
      const app = semApps.find((a) => String(a.classRollNumber).replace(/\D/g, "").padStart(5, "0") === roll);
      const rollPrefix = app ? (app.examType === "ARREARS" ? app.arrearsRoll : app.regularRoll) : "DCBL-XX-XXXX-XX";

      results.push({
        classRollNumber: roll,
        rollPrefix: rollPrefix,
        regNo: student?.regNo || "",
        fullName: student?.fullName || (iName >= 0 ? row[iName] : "").toUpperCase(),
        motherName: student?.motherName || "",
        fatherName: student?.fatherName || "",
        mobile: student?.mobile || "",
        email: student?.email || "",
        paper1: p1, paper2: p2, paper3: p3, paper4: p4,
        total, maxTotal,
        percentage: Math.round((total / maxTotal) * 10000) / 100,
        grade, status,
        tabulatedAt: formatUniversalDate(new Date()),
      });
    }

    const existing = readJSON<any[]>(RESULTS_FILE, []);
    const map = new Map(existing.map((r) => [r.classRollNumber, r]));
    for (const r of results) map.set(r.classRollNumber, r);
    const merged = Array.from(map.values());
    writeJSON(RESULTS_FILE, merged);

    return NextResponse.json({
      success: true,
      message: "Tabulated " + results.length + " student result(s) successfully!",
      totalInDatabase: merged.length,
      passCount: merged.filter((r) => r.status === "PASS").length,
      failCount: merged.filter((r) => r.status === "FAIL").length,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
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
    const results = readJSON<any[]>(RESULTS_FILE, []);
    return NextResponse.json({
      success: true, results, count: results.length,
      passCount: results.filter((r) => r.status === "PASS").length,
      failCount: results.filter((r) => r.status === "FAIL").length,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}



