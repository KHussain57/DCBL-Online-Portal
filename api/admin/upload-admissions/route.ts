import { NextRequest, NextResponse } from "next/server";
import { parseAdmittedStudentsCSV } from "@/lib/csv-admission-parser";

console.log("[ROUTE-LOADED] v2-mock-active");

const MOCK_REGISTERED_PORTAL_EMAILS = ["2@gmail.com", "kabir@example.com", "candidate@example.com"];

const db = {
  query: async (text: string, params?: unknown[]) => {
    console.log("[DCBL-DB]", text.trim().replace(/\s+/g, " "), params);
    if (text.includes("SELECT id, full_name, account_status FROM user_accounts")) {
      const emailQuery = String(params?.[0] || "").toLowerCase().trim();
      console.log("[MOCK-CHECK]", JSON.stringify(emailQuery), "found:", MOCK_REGISTERED_PORTAL_EMAILS.includes(emailQuery));
      if (MOCK_REGISTERED_PORTAL_EMAILS.includes(emailQuery)) {
        return { rows: [{ id: "usr_123", full_name: "Registered Candidate", account_status: "PENDING" }] };
      }
      return { rows: [] };
    }
    return { rows: [] };
  },
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No CSV file uploaded." }, { status: 400 });
    }
    const csvContent = await file.text();
    const parseResult = parseAdmittedStudentsCSV(csvContent, file.name);
    if (parseResult.errors.length > 0 && parseResult.validRows.length === 0) {
      return NextResponse.json({
        success: false,
        sessionYear: parseResult.sessionYear,
        batchNumber: parseResult.batchNumber,
        totalRows: 0,
        matchedCount: 0,
        unmatchedCount: 0,
        validationErrors: parseResult.errors,
        matchErrors: [],
        dbErrors: [],
      });
    }
    const matchErrors: any[] = [];
    const dbErrors: any[] = [];
    let matchedCount = 0;
    let unmatchedCount = 0;
    for (let i = 0; i < parseResult.validRows.length; i++) {
      const row = parseResult.validRows[i];
      const rowNum = i + 2;
      const userRes = await db.query(
        "SELECT id, full_name, account_status FROM user_accounts WHERE email_id = $1",
        [row.email]
      );
      if (!userRes.rows || userRes.rows.length === 0) {
        unmatchedCount++;
        matchErrors.push({
          row: rowNum,
          crn: row.crn,
          email: row.email,
          reason: "No portal account found. Student must sign up first.",
        });
        continue;
      }
      matchedCount++;
    }
    return NextResponse.json({
      success: true,
      sessionYear: parseResult.sessionYear,
      batchNumber: parseResult.batchNumber,
      totalRows: parseResult.validRows.length,
      matchedCount,
      unmatchedCount,
      validationErrors: parseResult.errors,
      matchErrors,
      dbErrors,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed." }, { status: 500 });
  }
}
