import { NextRequest, NextResponse } from "next/server";

import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import { store } from "@/lib/demo-store";
import { formatUniversalDate } from "@/lib/date-utils";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const escapeCSV = (cell: unknown) => {
  const str = String(cell ?? "").replace(/"/g, '""');
  return `"${str}"`;
};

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

    const allRegs = store.getRegistrations() || [];

    const headers = [
      "Sl No",
      "Registration Number",
      "Full Name",
      "Date of Birth (dd/mmmm/yyyy)",
      "Gender",
      "Mother's Name",
      "Father's Name",
      "Mobile",
      "Email",
      "Exam Centre",
      "Status",
      "Submitted At (dd/mmmm/yyyy)",
    ];

    const rows = allRegs.map((r: any, index: number) => [
      index + 1,
      r.registrationNumber || "",
      r.fullName || "",
      formatUniversalDate(r.dateOfBirth),
      r.gender || "",
      r.motherName || "",
      r.fatherName || "",
      r.mobile || "",
      r.emailId || "",
      r.examCentre || "",
      r.status || "CONFIRMED",
      formatUniversalDate(r.submittedAt),
    ]);

    const csvBody = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const csvContent = "\uFEFF" + csvBody;
    const fileDate = formatUniversalDate(new Date()).replace(/\//g, "-");

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="DCBL_Registrations_${fileDate}.csv"`,
      },
    });
  } catch (error: unknown) {
    console.error("Export CSV error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
