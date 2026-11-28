import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { verifyToken, checkRateLimit, clientIp } from "@/lib/auth";
import { verifyAdminToken } from "@/lib/admin-auth";

/**
 * Hardened DAT result lookup (remediates SEC-05).
 *
 * Removed from the previous version:
 *  - loose "suffix" matching (a 3-4 digit fragment such as "0001" matched
 *    ANY registration ending in those digits -> enumeration of other
 *    candidates' results);
 *  - unauthenticated access.
 *
 * Now: authentication is required (candidate or admin), matching is exact on
 * the full registration number, lookups are rate limited, and the response
 * exposes only minimal result fields.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cleanKey = (value: unknown): string =>
  String(value ?? "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

export async function GET(req: NextRequest) {
  try {
    const header = req.headers.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : header.trim();

    const admin = verifyAdminToken(token);
    const payload = admin ? null : verifyToken(token);
    if (!admin && !payload) {
      return NextResponse.json(
        { success: false, error: "Login is required to view results." },
        { status: 401 }
      );
    }

    const ip = clientIp(req);
    const rlIdentifier = `dat-result:${payload?.mobile || ip}`;
    if (!checkRateLimit(rlIdentifier, 30, 60_000).allowed) {
      return NextResponse.json(
        { success: false, error: "Too many lookups. Please wait a moment." },
        { status: 429 }
      );
    }

    const regNo = req.nextUrl.searchParams.get("regNo") || "";
    const targetKey = cleanKey(regNo);
    if (!targetKey) {
      return NextResponse.json({ success: false, error: "Registration number required." }, { status: 400 });
    }

    const results = store.getDatResults();
    if (!Array.isArray(results) || results.length === 0) {
      return NextResponse.json({
        success: true,
        published: false,
        message: "DAT results have not been published yet.",
      });
    }

    // EXACT match on the full registration/roll number only.
    const record = results.find((r) => {
      const candidate = cleanKey(
        (r as unknown as Record<string, unknown>).registrationNumber ||
          (r as unknown as Record<string, unknown>).rollNumber ||
          (r as unknown as Record<string, unknown>).id
      );
      return candidate.length > 0 && candidate === targetKey;
    }) as unknown as Record<string, any> | undefined;

    if (!record) {
      return NextResponse.json({
        success: true,
        published: true,
        found: false,
        message: "No DAT result record found for this registration number.",
      });
    }

    const rawStatus = String(record.status || record.rawResult || record.result || "").toUpperCase();
    const isPass =
      rawStatus === "PASS" ||
      rawStatus === "QUALIFIED" ||
      rawStatus === "SELECTED" ||
      rawStatus.includes("SELECT");

    return NextResponse.json({
      success: true,
      published: true,
      found: true,
      resultStatus: isPass ? "SELECTED" : "NOT SELECTED",
      result: {
        registrationNumber: record.registrationNumber || record.rollNumber,
        name: record.name,
        score: record.score,
        maxScore: record.maxScore,
        rank: record.rank ?? null,
        status: isPass ? "SELECTED" : "NOT SELECTED",
      },
    });
  } catch {
    return NextResponse.json({ success: false, error: "Error checking DAT result." }, { status: 500 });
  }
}