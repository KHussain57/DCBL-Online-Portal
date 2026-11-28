import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { renderTemplate } from "@/lib/template-engine";
import { formatUniversalDate } from "@/lib/date-utils";

/**
 * Certificate Slip - printable collection record for a certificate
 * application.
 *
 * GET ?roll=<class roll>&type=MSPC|DIPLOMA
 * Picks the matching application (prefers an ISSUED one, otherwise the most
 * recent). The slip always shows the CURRENT STATUS; the certificate number
 * appears only once the office has marked the certificate as ISSUED.
 * No user input is ever reflected into error pages.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cleanKey = (value: unknown): string =>
  String(value ?? "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

type CertType = "MSPC" | "DIPLOMA";

function parseType(value: unknown): CertType | undefined {
  const key = cleanKey(value);
  if (key.includes("MSPC") || key.includes("MARK")) return "MSPC";
  if (key.includes("DIP")) return "DIPLOMA";
  return undefined;
}

const TYPE_LABEL: Record<CertType, string> = {
  MSPC: "Mark Sheet-cum-Provisional Certificate (MSPC)",
  DIPLOMA: "Diploma Certificate",
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Application Received - Under Process",
  APPROVED: "Approved - Ready for Issue",
  ISSUED: "Issued - Ready for Collection",
  REJECTED: "Application Rejected",
};

const STATUS_NOTE: Record<string, string> = {
  PENDING: "Your application is recorded and queued for office verification. Keep this slip and check the status again in the DCBL Certificates module.",
  APPROVED: "The office has approved your application. The certificate will be issued on the announced date; bring this slip when collecting it.",
  ISSUED: "The certificate has been issued. Collect the original from the Distance Education Centre office against this slip.",
  REJECTED: "The application was rejected by the office. Please contact the help desk for the reason and further guidance.",
};

function errorPage(title: string, message: string, status: number) {
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>${title}</title></head>
<body style="font-family:sans-serif;padding:50px;text-align:center;color:#1e293b;">
  <h2>${title}</h2>
  <p>${message}</p>
  <p style="font-size:13px;color:#64748b;">Check the roll number and try again, or contact the help desk.</p>
</body></html>`;
  return new NextResponse(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function GET(req: NextRequest) {
  try {
    const params = req.nextUrl.searchParams;
    const rawRoll = (params.get("roll") || "").trim();
    const typeParam = parseType(params.get("type"));

    if (!rawRoll) {
      return errorPage("Certificate Slip", "A class roll number is required to open a certificate slip.", 400);
    }

    const wanted = cleanKey(rawRoll);
    const wantedPadded = wanted.padStart(5, "0");
    const wantedBare = wanted.replace(/^0+/, "");

    const rollMatches = (rollValue: unknown): boolean => {
      const key = cleanKey(rollValue);
      return (
        key === wanted ||
        key === wantedPadded ||
        key.replace(/^0+/, "") === wantedBare ||
        key.replace(/^0+/, "") === wanted
      );
    };

    const all = store.getCertificateApplications();
    let matches = all.filter((app) => rollMatches(app.rollNumber));
    if (typeParam) {
      const typed = matches.filter((app) => app.certificateType === typeParam);
      if (typed.length > 0) matches = typed;
    }
    if (matches.length === 0) {
      return errorPage(
        "Certificate Application Not Found",
        "No certificate application matches this roll number. Apply from the DCBL Certificates module in your dashboard first.",
        404
      );
    }

    const issued = matches.find((app) => app.status === "ISSUED");
    const app = issued || matches[0];

    const settings = store.getSettings();
    const status = String(app.status || "PENDING").toUpperCase();

    const html = renderTemplate("certificate-slip", {
      SESSION_LABEL: String(settings.academicSession || "-"),
      SLIP_REF: `CERT-${cleanKey(app.id || app.rollNumber)}`,
      ISSUE_DATE: formatUniversalDate(new Date()),
      FULL_NAME: String(app.fullName || "-"),
      CLASS_ROLL_NUMBER: String(app.rollNumber || "-"),
      CERT_TYPE_LABEL: TYPE_LABEL[app.certificateType] || String(app.certificateType || "-"),
      YEAR_OF_PASSING: String(app.yearOfPassing || "-"),
      GRADE: String(app.grade || "-"),
      APPLICATION_ID: String(app.id || "-"),
      STATUS_LABEL: STATUS_LABEL[status] || status,
      STATUS_NOTE: STATUS_NOTE[status] || "",
      CERTIFICATE_NUMBER: String(app.certificateNumber || "To be assigned when the certificate is issued"),
      HELPDESK_PHONE: String(settings.helpDeskPhone || "-"),
      HELPDESK_HOURS: String(settings.helpDeskHours || ""),
    });

    return new NextResponse(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch {
    return errorPage("Error Loading Certificate Slip", "An internal error occurred.", 500);
  }
}