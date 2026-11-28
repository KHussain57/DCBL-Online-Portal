import { NextRequest, NextResponse } from "next/server";

import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import { verifyToken } from "@/lib/auth";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATA_DIR = path.join(process.cwd(), "data");
const CANDIDATES_FILE = path.join(DATA_DIR, "candidates.json");
const ADMITTED_FILE = path.join(DATA_DIR, "admitted-students.json");
const REG_FILE = path.join(DATA_DIR, "registrations.json");
const SEM_APPS_FILE = path.join(DATA_DIR, "sem-exam-applications.json");

function readJSON<T>(file: string, fallback: T): T {
  try {
    if (!fs.existsSync(file)) return fallback;
    const content = fs.readFileSync(file, "utf8");
    return content ? JSON.parse(content) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(file: string, data: unknown) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

function cleanMobile(v: any) {
  return String(v || "").replace(/\D/g, "").trim();
}

function cleanEmail(v: any) {
  return String(v || "").trim().toLowerCase();
}

function cleanName(v: any) {
  return String(v || "").trim().replace(/\s+/g, " ");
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
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const decoded = verifyToken(token);
    
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = (searchParams.get("q") || "").trim();

    if (!query) {
      return NextResponse.json({ success: false, error: "Search query required" }, { status: 400 });
    }

    const qLower = query.toLowerCase();
    const qDigits = query.replace(/\D/g, "");

    const candidates = readJSON<any[]>(CANDIDATES_FILE, []);
    const admitted = readJSON<any[]>(ADMITTED_FILE, []);
    const registrations = readJSON<any[]>(REG_FILE, []);

    const results: any[] = [];
    const seen = new Set<string>();

    const pushUnique = (item: any) => {
      const key = `${item.classRollNumber || ""}|${item.regNo || ""}|${item.mobile || ""}|${item.email || ""}|${item.name || ""}`;
      if (seen.has(key)) return;
      seen.add(key);
      results.push(item);
    };

    // Search admitted students
    for (const a of admitted) {
      const name = String(a.fullName || "");
      const mobile = String(a.mobile || "");
      const email = String(a.email || "");
      const roll = String(a.classRollNumber || "");
      const regNo = String(a.regNo || "");

      if (
        name.toLowerCase().includes(qLower) ||
        email.toLowerCase().includes(qLower) ||
        mobile.includes(query) ||
        roll.includes(query) ||
        regNo.toLowerCase().includes(qLower) ||
        (qDigits && (mobile.includes(qDigits) || roll.includes(qDigits)))
      ) {
        pushUnique({
          source: "admitted",
          id: a.regNo || a.classRollNumber,
          name: a.fullName || "",
          mobile: a.mobile || "",
          email: a.email || "",
          regNo: a.regNo || "",
          classRollNumber: a.classRollNumber || "",
        });
      }
    }

    // Search candidates
    for (const c of candidates) {
      const name = String(c.name || "");
      const mobile = String(c.mobile || "");
      const email = String(c.email || "");

      if (
        name.toLowerCase().includes(qLower) ||
        email.toLowerCase().includes(qLower) ||
        mobile.includes(query) ||
        (qDigits && mobile.includes(qDigits))
      ) {
        const matchAdmitted = admitted.find(
          (a) => String(a.mobile || "") === mobile
        );

        pushUnique({
          source: "candidate",
          id: c.id,
          name: c.name || "",
          mobile: c.mobile || "",
          email: c.email || "",
          regNo: matchAdmitted?.regNo || "",
          classRollNumber: matchAdmitted?.classRollNumber || "",
        });
      }
    }

    // Search registrations
    for (const r of registrations) {
      const name = String(r.fullName || "");
      const mobile = String(r.mobile || "");
      const email = String(r.emailId || r.email || "");
      const regNo = String(r.registrationNumber || r.registrationNo || "");

      if (
        name.toLowerCase().includes(qLower) ||
        email.toLowerCase().includes(qLower) ||
        mobile.includes(query) ||
        regNo.toLowerCase().includes(qLower) ||
        (qDigits && mobile.includes(qDigits))
      ) {
        pushUnique({
          source: "registration",
          id: r.id || regNo,
          name: r.fullName || "",
          mobile: r.mobile || "",
          email: r.emailId || r.email || "",
          regNo: regNo,
          classRollNumber: "",
        });
      }
    }

    return NextResponse.json({ success: true, results });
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
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const decoded = verifyToken(token);
    
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

    const classRollNumber = String(body.classRollNumber || "").trim();
    const regNo = String(body.regNo || "").trim();
    const oldMobile = cleanMobile(body.oldMobile);
    const oldEmail = cleanEmail(body.oldEmail);
    const oldName = cleanName(body.oldName).toUpperCase();

    const newName = cleanName(body.newName);
    const newMobile = cleanMobile(body.newMobile);
    const newEmail = cleanEmail(body.newEmail);

    if (!newName && !newMobile && !newEmail) {
      return NextResponse.json({ error: "Provide at least one field to update (Name / Mobile / Email)" }, { status: 400 });
    }

    if (newMobile && newMobile.length !== 10) {
      return NextResponse.json({ error: "Mobile number must be 10 digits" }, { status: 400 });
    }

    let updatedCount = 0;

    // 1) admitted-students.json
    const admitted = readJSON<any[]>(ADMITTED_FILE, []);
    for (const a of admitted) {
      const match =
        (classRollNumber && String(a.classRollNumber) === classRollNumber) ||
        (regNo && String(a.regNo) === regNo) ||
        (oldMobile && String(a.mobile || "") === oldMobile) ||
        (oldEmail && String(a.email || "").toLowerCase() === oldEmail) ||
        (oldName && String(a.fullName || "").toUpperCase() === oldName);

      if (match) {
        if (newName) a.fullName = newName.toUpperCase();
        if (newMobile) a.mobile = newMobile;
        if (newEmail) a.email = newEmail;
        updatedCount++;
      }
    }
    writeJSON(ADMITTED_FILE, admitted);

    // 2) candidates.json
    const candidates = readJSON<any[]>(CANDIDATES_FILE, []);
    for (const c of candidates) {
      const match =
        (oldMobile && String(c.mobile || "") === oldMobile) ||
        (oldEmail && String(c.email || "").toLowerCase() === oldEmail) ||
        (oldName && String(c.name || "").toUpperCase() === oldName) ||
        (newMobile && String(c.mobile || "") === newMobile) ||
        (newEmail && String(c.email || "").toLowerCase() === newEmail);

      if (match) {
        if (newName) c.name = newName;
        if (newMobile) c.mobile = newMobile;
        if (newEmail) c.email = newEmail;
        updatedCount++;
      }
    }
    writeJSON(CANDIDATES_FILE, candidates);

    // 3) registrations.json
    const registrations = readJSON<any[]>(REG_FILE, []);
    for (const r of registrations) {
      const rReg = String(r.registrationNumber || r.registrationNo || r.applicationNumber || "");
      const match =
        (regNo && rReg === regNo) ||
        (oldMobile && String(r.mobile || "") === oldMobile) ||
        (oldEmail && String(r.emailId || r.email || "").toLowerCase() === oldEmail) ||
        (oldName && String(r.fullName || "").toUpperCase() === oldName);

      if (match) {
        if (newName) r.fullName = newName.toUpperCase();
        if (newMobile) r.mobile = newMobile;
        if (newEmail) {
          r.emailId = newEmail;
          r.email = newEmail;
        }
        updatedCount++;
      }
    }
    writeJSON(REG_FILE, registrations);

    // 4) sem-exam-applications.json
    const semApps = readJSON<any[]>(SEM_APPS_FILE, []);
    for (const s of semApps) {
      const match =
        (classRollNumber && String(s.classRollNumber || "") === classRollNumber) ||
        (regNo && String(s.regNo || "") === regNo) ||
        (oldMobile && String(s.mobile || "") === oldMobile) ||
        (oldEmail && String(s.email || "").toLowerCase() === oldEmail) ||
        (oldName && String(s.fullName || "").toUpperCase() === oldName);

      if (match) {
        if (newName) s.fullName = newName.toUpperCase();
        if (newMobile) s.mobile = newMobile;
        if (newEmail) s.email = newEmail;
        updatedCount++;
      }
    }
    writeJSON(SEM_APPS_FILE, semApps);

    return NextResponse.json({
      success: true,
      message: `Updated Contact Details across ${updatedCount} records.`,
      updatedCount,
      updated: {
        name: newName || null,
        mobile: newMobile || null,
        email: newEmail || null,
      },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
