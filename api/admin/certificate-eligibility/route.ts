import { NextRequest, NextResponse } from "next/server";
import { store, CertificateEligibility } from "@/lib/demo-store";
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

function parseCsvContent(text: string): Array<Partial<CertificateEligibility>> {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/"/g, ""));
  const rollIdx = headers.findIndex((h) => h.includes("roll"));
  const nameIdx = headers.findIndex((h) => h.includes("name"));
  const typeIdx = headers.findIndex((h) => h.includes("type") || h.includes("certificate"));
  const yearIdx = headers.findIndex((h) => h.includes("year") || h.includes("passing"));
  const gradeIdx = headers.findIndex((h) => h.includes("grade") || h.includes("division"));
  const examIdx = headers.findIndex((h) => h.includes("exam"));

  if (rollIdx < 0 || nameIdx < 0) {
    throw new Error("CSV must contain columns: Class Roll Number and Full Name (Certificate Type column required for mixed lists).");
  }
  if (typeIdx < 0) {
    throw new Error("CSV must contain a Certificate Type column (MSPC or DIPLOMA).");
  }

  const rows: Array<Partial<CertificateEligibility>> = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i]);
    const roll = (cells[rollIdx] || "").replace(/\D/g, "").padStart(5, "0");
    const name = (cells[nameIdx] || "").trim().toUpperCase();
    const typeRaw = (cells[typeIdx] || "").trim().toUpperCase();
    const year = yearIdx >= 0 ? (cells[yearIdx] || "").trim() : "";
    const grade = gradeIdx >= 0 ? (cells[gradeIdx] || "").trim().toUpperCase() : "PASS";
    const examPassed = examIdx >= 0 ? (cells[examIdx] || "DCBL").trim().toUpperCase() : "DCBL";

    if (!roll || !name) continue;
    if (typeRaw !== "MSPC" && typeRaw !== "DIPLOMA") continue;

    rows.push({
      classRollNumber: roll,
      fullName: name,
      certificateType: typeRaw as "MSPC" | "DIPLOMA",
      examPassed,
      yearOfPassing: year || String(new Date().getFullYear()),
      grade: grade || "PASS",
    });
  }
  return rows;
}

export async function GET(req: NextRequest) {
  const admin = adminIdentity(req);
  if (!admin) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }

  const typeFilter = req.nextUrl.searchParams.get("type");
  let list = store.getCertificateEligibility();
  if (typeFilter === "MSPC" || typeFilter === "DIPLOMA") {
    list = list.filter((e) => e.certificateType === typeFilter);
  }

  const all = store.getCertificateEligibility();
  return NextResponse.json({
    success: true,
    eligibility: list,
    stats: {
      total: all.length,
      mspc: all.filter((e) => e.certificateType === "MSPC").length,
      diploma: all.filter((e) => e.certificateType === "DIPLOMA").length,
      // Legacy key names kept for older clients.
      mspcCount: all.filter((e) => e.certificateType === "MSPC").length,
      diplomaCount: all.filter((e) => e.certificateType === "DIPLOMA").length,
    },
  });
}

export async function POST(req: NextRequest) {
  const admin = adminIdentity(req);
  if (!admin) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }

  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      if (!file) {
        return NextResponse.json({ success: false, error: "No CSV file provided" }, { status: 400 });
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json({ success: false, error: "File too large (maximum 2 MB)." }, { status: 400 });
      }

      const text = await file.text();
      const rows = parseCsvContent(text);
      if (rows.length === 0) {
        return NextResponse.json(
          { success: false, error: "No valid rows found in the CSV. Required columns: Roll, Name, Type (MSPC/DIPLOMA), Year, Grade." },
          { status: 400 }
        );
      }

      const updated = store.upsertEligibilityRecords(rows, admin.username || "admin");
      return NextResponse.json({
        success: true,
        message: `Successfully imported ${rows.length} certificate eligibility records.`,
        imported: rows.length,
        totalInDatabase: updated.length,
      });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ success: false, error: "Invalid payload" }, { status: 400 });
    }

    const { classRollNumber, fullName, certificateType, yearOfPassing, grade } = body as Record<string, any>;
    if (!classRollNumber || !fullName || !certificateType) {
      return NextResponse.json(
        { success: false, error: "Class Roll Number, Full Name, and Certificate Type are required" },
        { status: 400 }
      );
    }
    if (certificateType !== "MSPC" && certificateType !== "DIPLOMA") {
      return NextResponse.json({ success: false, error: "Certificate type must be MSPC or DIPLOMA" }, { status: 400 });
    }

    const row = {
      classRollNumber: String(classRollNumber).replace(/\D/g, "").padStart(5, "0"),
      fullName: String(fullName).toUpperCase(),
      certificateType: certificateType as "MSPC" | "DIPLOMA",
      examPassed: "DCBL",
      yearOfPassing: String(yearOfPassing || new Date().getFullYear()),
      grade: String(grade || "PASS").toUpperCase(),
    };

    const updated = store.upsertEligibilityRecords([row], admin.username || "admin");
    return NextResponse.json({
      success: true,
      message: "Eligibility record added successfully.",
      record: row,
      totalInDatabase: updated.length,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Import failed" }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const admin = adminIdentity(req);
  if (!admin) {
    return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 401 });
  }

  const typeFilter = req.nextUrl.searchParams.get("type");
  const idFilter = req.nextUrl.searchParams.get("id");

  if (idFilter) {
    const deleted = store.deleteEligibilityRecord(idFilter);
    if (!deleted) return NextResponse.json({ success: false, error: "Record not found" }, { status: 404 });
    return NextResponse.json({ success: true, message: "Record deleted" });
  }

  if (typeFilter) {
    const removed = store.clearEligibilityByType(typeFilter);
    return NextResponse.json({
      success: true,
      message: `Cleared ${removed} eligibility record${removed === 1 ? "" : "s"}.`,
      removed,
    });
  }

  return NextResponse.json({ success: false, error: "Specify ?type=MSPC/DIPLOMA/ALL or ?id=<id>" }, { status: 400 });
}
