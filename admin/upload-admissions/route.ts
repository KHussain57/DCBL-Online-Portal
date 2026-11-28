import { NextRequest, NextResponse } from "next/server";
import { parseAdmittedStudentsCSV } from "@/lib/csv-admission-parser";

// Mock registered portal users for Offline Development Mode
// Add any emails here that should count as "already signed up on the portal"
const MOCK_REGISTERED_PORTAL_EMAILS = [
  "2@gmail.com",
];

// In-memory DB placeholder until real DB connection stage
const db = {
  query: async (text: string, params?: unknown[]) => {
    console.log("[DCBL-DB]", text.trim().replace(/\s+/g, ' '), params);

    // Simulate checking if candidate signed up on portal
    if (text.includes("SELECT id, full_name, account_status FROM user_accounts")) {
      const emailQuery = (params && params[0] ? String(params[0]).toLowerCase().trim() : "");
      
      if (MOCK_REGISTERED_PORTAL_EMAILS.includes(emailQuery)) {
        return {
          rows: [
            {
              id: `usr_${emailQuery.replace(/[^a-z0-9]/g, "_")}`,
              full_name: "Registered Candidate",
              account_status: "PENDING",
            },
          ],
        };
      }
      return { rows: [] }; // Return empty if not in registered list
    }

    return { rows: [] };
  },
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No CSV file uploaded." },
        { status: 400 }
      );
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

    const matchErrors: Array<{ row: number; crn: string; email: string; reason: string }> = [];
    const dbErrors: Array<{ row: number; crn: string; reason: string }> = [];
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

      const user = userRes.rows[0];

      try {
        await db.query(
          `INSERT INTO students 
            (crn, reg_no, name, mobile_no, email_id, date_of_birth, mother_name, father_name, date_of_admission, study_centre, user_account_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           ON CONFLICT (crn) DO UPDATE SET
            reg_no = EXCLUDED.reg_no,
            name = EXCLUDED.name,
            mobile_no = EXCLUDED.mobile_no,
            email_id = EXCLUDED.email_id,
            date_of_birth = EXCLUDED.date_of_birth,
            mother_name = EXCLUDED.mother_name,
            father_name = EXCLUDED.father_name,
            date_of_admission = EXCLUDED.date_of_admission,
            study_centre = EXCLUDED.study_centre,
            user_account_id = EXCLUDED.user_account_id`,
          [
            row.crn,
            row.regNo,
            row.name,
            row.mobile,
            row.email,
            row.dob,
            row.motherName,
            row.fatherName,
            row.admissionDate,
            row.studyCentre,
            user.id,
          ]
        );

        await db.query(
          "UPDATE user_accounts SET account_status = 'ADMITTED' WHERE id = $1",
          [user.id]
        );

        matchedCount++;
      } catch (dbErr: any) {
        dbErrors.push({
          row: rowNum,
          crn: row.crn,
          reason: dbErr.message || "Database insert failed.",
        });
      }
    }

    await db.query(
      `INSERT INTO admission_uploads 
        (filename, academic_session, total_rows, matched_count, unmatched_count, validation_error_count, error_details)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        file.name,
        parseResult.sessionYear,
        parseResult.validRows.length,
        matchedCount,
        unmatchedCount,
        parseResult.errors.length,
        JSON.stringify({
          validationErrors: parseResult.errors,
          matchErrors,
          dbErrors,
        }),
      ]
    );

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
    return NextResponse.json(
      { error: err.message || "Failed to process upload." },
      { status: 500 }
    );
  }
}