import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET: Retrieves Phase 1 registration applications matching the candidate's mobile number or email.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mobileQuery = (searchParams.get("mobile") || "").trim().toLowerCase();

    // Fetch all registrations from registrations.json via the demo-store
    const allRegistrations = store.getRegistrations();

    // If no specific identifier is provided, return an empty array to secure data privacy
    if (!mobileQuery) {
      return NextResponse.json({ 
        success: true, 
        registrations: [],
        message: "No identifier provided."
      });
    }

    // Filter registrations where either mobile or emailId matches the query
    const filteredRegistrations = allRegistrations.filter((reg) => {
      const candidateMobile = (reg.mobile || "").trim().toLowerCase();
      const candidateEmail = (reg.emailId || "").trim().toLowerCase();
      
      return candidateMobile === mobileQuery || candidateEmail === mobileQuery;
    });

    return NextResponse.json({ 
      success: true, 
      registrations: filteredRegistrations 
    });

  } catch (error: any) {
    console.error("Error retrieving candidate registrations:", error);
    
    // Always return a valid JSON payload to prevent 'Unexpected token' client-side crashes
    return NextResponse.json(
      { 
        success: false, 
        registrations: [], 
        error: "Failed to retrieve registration records." 
      }, 
      { status: 500 }
    );
  }
}