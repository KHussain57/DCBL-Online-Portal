import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { verifyToken } from "@/lib/auth";
import { verifyAdminToken } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

function adminIdentity(req: NextRequest): { username?: string } | null {
  const admin = verifyAdminToken(req);
  if (admin) return { username: admin.username };
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const decoded = verifyToken(token);
  if (decoded && decoded.role === "admin") return { username: decoded.username };
  return null;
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

type IssuedRow = {
  classRollNumber: string;
  certificateType: "MSPC" | "DIPLOMA";
  fullName?: string;
  yearOfPassing?: string;
  grade?: string;
  certificateNumber?: string;
  issueDate?: string;
};

/**
 * Header-mapped parser for the Certificates Issued Register CSV.
 * Recognised headers (contains): roll, type/certificate, name, year/passing,
 * grade/division, certificate number/serial, issue/date.
 */
function parseIssuedCsv(text: string): { rows: IssuedRow[]; problems: string[] } {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim().length > 0);
  const problems: string[] = [];
  if (lines.length < 2) {
    return { rows: [], problems: ["CSV must contain a header row and at least one data row."] };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/"/g, ""));
  const rollIdx = headers.findIndex((h) => h.includes("roll"));
  const typeIdx = headers.findIndex((h) => h.includes("type") || h.includes("certificate") && !h.includes("number") && !h.includes("serial"));
  const nameIdx = headers.findIndex((h) => h.includes("name"));
  const yearIdx = headers.findIndex((h) => h.includes("year") || h.includes("passing"));
  const gradeIdx = headers.findIndex((h) => h.includes("grade") || h.includes("division"));
  const certNoIdx = headers.findIndex((h) => (h.includes("number") || h.includes("serial") || h.includes("cert")) && !h.includes("type"));
  const dateIdx = headers.findIndex((h) => h.includes("date"));

  if (rollIdx < 0) {
    return { rows: [], problems: ["CSV must contain a Class Roll Number column."] };
  }
  // Default certificate type column: the office keeps one type per register upload.
  let defaultType: "MSPC" | "DIPLOMA" | null = null;
  if (typeIdx < 0) {
    const joined = lines.slice(1).join(" ").toUpperCase();
    defaultType = joined.includes("DIPLOMA") && !joined.includes("MSPC") ? "DIPLOMA" : "MSPC";
  }

  const rows: IssuedRow[] = [];
  const seen = new Set<string>();
  for (let i = 1; i < lines.length; i++) {
    const rowNo = i; // includes header, matches spreadsheet row numbering
    const cells = splitCsvLine(lines[i]);
    const rollDigits = (cells[rollIdx] || "").replace(/\D/g, "");
    if (rollDigits.length < 4 || rollDigits.length > 5) {
      problems.push(`Row ${rowNo}: Class Roll Number "${cells[rollIdx]}" must be 4-5 digits.`);
      continue;
    }
    const roll = rollDigits.padStart(5, "0");
    const typeRaw = typeIdx >= 0 ? (cells[typeIdx] || "").trim().toUpperCase() : defaultType || "MSPC";
    if (typeRaw !== "MSPC" && typeRaw !== "DIPLOMA") {
      problems.push(`Row ${rowNo}: certificate type must be MSPC or DIPLOMA (got "${cells[typeIdx]}").`);
      continue;
    }
    const key = `${roll}_${typeRaw}`;
    if (seen.has(key)) {
      problems.push(`Row ${rowNo}: duplicate entry for roll ${roll} (${typeRaw}); keeping the first occurrence.`);
      continue;
    }
    seen.add(key);
    rows.push({
      classRollNumber: roll,
      certificateType: typeRaw as "MSPC" | "DIPLOMA",
      fullName: nameIdx >= 0 ? (cells[nameIdx] || "").trim().toUpperCase() : "",
      yearOfPassing: yearIdx >= 0 ? (cells[yearIdx] || "").trim() : "",
      grade: gradeIdx >= 0 ? (cells[gradeIdx] || "").trim().toUpperCase() : "",
      certificateNumber: certNoIdx >= 0 ? (cells[certNoIdx] || "").trim() : "",
      issueDate: dateIdx >= 0 ? (cells[dateIdx] || "").trim() : "",
    });
  }
  return { rows, problems };
}

export async function GET(req: NextRequest) {
  const admin = adminIdentity(req);
  if (!admin) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }
  const register = store.getCertificateIssuedRegister();
  return NextResponse.json({
    success: true,
    register,
    stats: {
      total: register.length,
      mspc: register.filter((r) => r.certificateType === "MSPC").length,
      diploma: register.filter((r) => r.certificateType === "DIPLOMA").length,
    },
  });
}

export async function POST(req: NextRequest) {
  const admin = adminIdentity(req);
  if (!admin) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ success: false, error: "No CSV file provided" }, { status: 400 });
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ success: false, error: "File too large (maximum 2 MB)." }, { status: 400 });
    }

    const text = await file.text();
    const { rows, problems } = parseIssuedCsv(text);
    if (rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No valid rows found in the CSV. Required column: Class Roll Number (plus Certificate Type, or a single-type register).",
          problems: problems.slice(0, 50),
        },
        { status: 400 }
      );
    }

    const saved = store.replaceCertificateIssuedRegister(rows, admin.username || "admin");
    return NextResponse.json({
      success: true,
      message: `Issued Register uploaded: ${saved.length} record${saved.length === 1 ? "" : "s"} saved. Already-issued certificates are now d-blocked from re-application.`,
      imported: saved.length,
      warnings: problems.slice(0, 20),
      stats: {
        total: saved.length,
        mspc: saved.filter((r) => r.certificateType === "MSPC").length,
        diploma: saved.filter((r) => r.certificateType === "DIPLOMA").length,
      },
    });
  } catch (err: any) {
    console.error("[certificate-issued-register] POST failed:", err?.message || err);
    return NextResponse.json({ success: false, error: "Server error while processing the CSV." }, { status: 500 });
  }
}
