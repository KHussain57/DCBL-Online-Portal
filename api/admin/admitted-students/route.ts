import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = verifyAdminToken(req);
  if (!admin) return unauthorizedResponse("Unauthorized access");

  try {
    const students = store.getAdmittedStudents();
    return NextResponse.json({
      success: true,
      count: students.length,
      totalInDatabase: students.length,
      students
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to fetch admitted students" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const admin = verifyAdminToken(req);
  if (!admin) return unauthorizedResponse("Unauthorized access");

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ success: false, error: "No CSV file uploaded." }, { status: 400 });
    }

    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);

    if (lines.length <= 1) {
      return NextResponse.json({ success: false, error: "CSV file is empty or missing data rows." }, { status: 400 });
    }

    const existing = store.getAdmittedStudents();
    const map = new Map<string, any>();
    existing.forEach((s) => {
      if (s.classRollNumber) map.set(String(s.classRollNumber).trim(), s);
    });

    const headerCols = lines[0].split(",").map((c) => c.trim().replace(/^"|"$/g, "").toLowerCase());
    const hasHeader = headerCols.some((c) => c.includes("roll") || c.includes("name") || c.includes("reg"));

    const startIndex = hasHeader ? 1 : 0;

    for (let i = startIndex; i < lines.length; i++) {
      const parts = lines[i].split(",").map((p) => p.trim().replace(/^"|"$/g, ""));
      if (parts.length < 2) continue;

      let classRollNumber = "";
      let registrationNumber = "";
      let fullName = "";
      let gender = "";
      let mobile = "";
      let email = "";

      if (hasHeader) {
        headerCols.forEach((col, colIdx) => {
          const val = parts[colIdx] || "";
          if (col.includes("roll")) classRollNumber = val;
          else if (col.includes("reg")) registrationNumber = val;
          else if (col.includes("name")) fullName = val;
          else if (col.includes("gender")) gender = val;
          else if (col.includes("mobile") || col.includes("phone")) mobile = val;
          else if (col.includes("email")) email = val;
        });
      } else {
        if (/^\d+$/.test(parts[0]) && parts.length >= 3 && !/^\d{5}$/.test(parts[0])) {
          classRollNumber = parts[1];
          registrationNumber = parts[2];
          fullName = parts[3] || "";
          gender = parts[4] || "";
          mobile = parts[5] || "";
          email = parts[6] || "";
        } else {
          classRollNumber = parts[0];
          registrationNumber = parts[1];
          fullName = parts[2] || "";
          gender = parts[3] || "";
          mobile = parts[4] || "";
          email = parts[5] || "";
        }
      }

      if (classRollNumber || fullName) {
        const key = classRollNumber.trim() || `ID_${Date.now()}_${i}`;
        const record = {
          id: map.get(key)?.id || Date.now() + i,
          classRollNumber: classRollNumber.trim(),
          registrationNumber: registrationNumber.trim(),
          fullName: fullName.trim(),
          gender: gender.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          updatedAt: new Date().toISOString()
        };
        map.set(key, record);
      }
    }

    const finalRoster = Array.from(map.values());
    store.saveAdmittedStudents(finalRoster);

    return NextResponse.json({
      success: true,
      message: `Successfully imported roster! Total admitted students in database: ${finalRoster.length}`,
      totalInDatabase: finalRoster.length,
      count: finalRoster.length
    });
  } catch (error: any) {
    console.error("Admitted Students CSV error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to process Admitted Students CSV file." }, { status: 500 });
  }
}