import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { renderTemplate } from "@/lib/template-engine";
import { formatUniversalDate } from "@/lib/date-utils";

/**
 * Printable User Manual (print copy #7 of the committee's request list).
 *
 * A single consolidated, print-ready manual covering every module of the
 * DCBL Online Portal: account creation with OTP, login, online admission
 * application, DAT admit card and result, semester examination application,
 * semester admit card, results, marksheet, certificates and the print desk.
 *
 * Public read-only document; contains no user data.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
  try {
    const settings = store.getSettings();

    const html = renderTemplate("user-manual", {
      ACADEMIC_SESSION: String(settings.academicSession || "-"),
      GENERATED_DATE: formatUniversalDate(new Date()),
      HELPDESK_PHONE: String(settings.helpDeskPhone || "-"),
      HELPDESK_HOURS: String(settings.helpDeskHours || ""),
      CONTACT_EMAIL: String(settings.contactEmail || "-"),
    });

    return new NextResponse(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch {
    const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>User Manual</title></head>
<body style="font-family:sans-serif;padding:50px;text-align:center;color:#1e293b;">
  <h2>User Manual</h2><p>The manual could not be loaded. Please contact the help desk.</p>
</body></html>`;
    return new NextResponse(html, {
      status: 500,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
}