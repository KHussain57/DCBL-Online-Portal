import { NextRequest, NextResponse } from "next/server";

import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import { store } from "@/lib/demo-store";
import { formatUniversalDate } from "@/lib/date-utils";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

    const rawRegistrations = store.getRegistrations() || [];

    const formattedList = rawRegistrations.map((r: any) => ({
      ...r,
      registrationNumber: r.registrationNumber || "",
      dateOfBirth: formatUniversalDate(r.dateOfBirth),
      paymentDate: r.paymentDate ? formatUniversalDate(r.paymentDate) : "",
      submittedAt: formatUniversalDate(r.submittedAt),
      status: r.status || "CONFIRMED",
    }));

    const sorted = [...formattedList].sort((a, b) => {
      const idA = Number(a.id) || 0;
      const idB = Number(b.id) || 0;
      return idB - idA;
    });

    return NextResponse.json({
      success: true,
      count: sorted.length,
      registrations: sorted,
    });
  } catch (error: any) {
    console.error("Get registrations error:", error);
    return NextResponse.json(
      { error: "Internal server error: " + error.message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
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

    const body = await req.json().catch(() => ({}));
    const registrationNumber = body.registrationNumber || body.regNo;
    const status = body.status || "CONFIRMED";

    if (!registrationNumber) {
      return NextResponse.json({ error: "Registration number is required" }, { status: 400 });
    }

    const updated = store.updateRegistrationStatus(registrationNumber, status);

    return NextResponse.json({
      success: true,
      message: `Candidate status updated successfully.`,
      status,
      registration: updated || { registrationNumber, status },
    });
  } catch (error: any) {
    console.error("Update registration error:", error);
    return NextResponse.json(
      { error: "Internal server error: " + error.message },
      { status: 500 }
    );
  }
}
