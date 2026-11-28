import { NextRequest, NextResponse } from "next/server";

import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import { store } from "@/lib/demo-store";
import { formatUniversalDate } from "@/lib/date-utils";
import { verifyToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    // ── Admin Authorization check ──
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const decoded = verifyToken(token);
    
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const registrationNumber = (body.registrationNumber || body.regNo || "") as string;

    if (!registrationNumber) {
      return NextResponse.json(
        { error: "registrationNumber is required" },
        { status: 400 }
      );
    }

    const confirmedStatus = "CONFIRMED";
    const timestamp = formatUniversalDate(new Date());

    let candidate = null;
    if (typeof store.updateRegistrationStatus === "function") {
      candidate = store.updateRegistrationStatus(registrationNumber, confirmedStatus);
    } else {
      const list = store.getRegistrations();
      candidate = list.find(
        (r) => r.registrationNumber === registrationNumber
      );
      if (candidate) {
        candidate.status = confirmedStatus;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Candidate ${registrationNumber} registration has been confirmed successfully.`,
      status: "CONFIRMED",
      verifiedAt: timestamp,
      candidate: candidate || {
        registrationNumber,
        status: "CONFIRMED",
        verifiedAt: timestamp
      }
    });
  } catch (error: any) {
    console.error("Confirmation endpoint error:", error);
    return NextResponse.json(
      { error: "Internal server error: " + error.message },
      { status: 500 }
    );
  }
}
