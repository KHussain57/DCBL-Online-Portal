import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import { escapeHtml } from "@/lib/template-engine";
import { formatUniversalDate } from "@/lib/date-utils";
import fs from "fs";
import path from "path";

/**
 * Hardened consolidated result sheet.
 *
 * position-fixed vs. the previous version:
 *  - GET handler referenced an undefined `req` (compile error);
 *  - result fields were concatenated into HTML unescaped.
 *
 * Rendering now escapes every data field; layout and response are unchanged.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RESULTS_FILE = path.join(process.cwd(), "data", "exam-results.json");

export async function GET(req: NextRequest) {
  const admin = verifyAdminToken(req);
  if (!admin) {
    return unauthorizedResponse("Unauthorized access");
  }

  try {
    let results: any[] = [];
    if (fs.existsSync(RESULTS_FILE)) {
      results = JSON.parse(fs.readFileSync(RESULTS_FILE, "utf8") || "[]");
    }

    const sorted = [...results].sort((a, b) => {
      const ra = String(a.classRollNumber).replace(/\D/g, "");
      const rb = String(b.classRollNumber).replace(/\D/g, "");
      return parseInt(ra) - parseInt(rb);
    });

    const passCount = sorted.filter((r) => r.status === "PASS").length;
    const failCount = sorted.filter((r) => r.status === "FAIL").length;
    const pct = sorted.length ? Math.round((passCount / sorted.length) * 100) : 0;

    const rows = sorted
      .map((r, i) =>
        "<tr><td>" +
        (i + 1) +
        "</td><td style='font-family:monospace;font-weight:bold'>" +
        escapeHtml(r.rollPrefix || "DCBL-REG") +
        "</td><td style='font-family:monospace;font-weight:bold'>" +
        escapeHtml(r.classRollNumber) +
        "</td><td style='font-weight:bold'>" +
        escapeHtml(r.fullName) +
        "</td><td>" +
        escapeHtml(r.paper1) +
        "</td><td>" +
        escapeHtml(r.paper2) +
        "</td><td>" +
        escapeHtml(r.paper3) +
        "</td><td>" +
        escapeHtml(r.paper4) +
        "</td><td style='font-weight:bold'>" +
        escapeHtml(r.total) +
        "</td><td>" +
        escapeHtml(r.percentage) +
        "%</td><td style='font-weight:bold'>" +
        escapeHtml(r.grade) +
        "</td><td style='color:" +
        (r.status === "PASS" ? "green" : "red") +
        ";font-weight:bold'>" +
        escapeHtml(r.status) +
        "</td></tr>"
      )
      .join("");

    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"/><title>DCBL Result Sheet</title>
<style>
*{box-sizing:border-bottomox}body{font-family:"Times New Roman",serif;padding:30px;color:#000}
.page{max-width:1100px;margin:0 auto}
.header{text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:15px}
.header h1{margin:0;font-size:18px}.header h2{margin:3px 0;font-size:14px}
.title{text-align:center;font-size:16px;font-weight:bold;margin:10px 0;text-decoration:text-decoration-underline}
.summary{text-align:center;font-size:13px;margin:10px 0}
table{width:100%;border-collapse:collapse;font-size:11px;margin:10px 0}
th,td{border:1px solid #000;padding:6px 4px;text-align:center}th{background:#e0e0e0;font-size:10px}
.footer{text-align:center;margin-top:40px;font-size:12px}
@media print{body{padding:10px}.no-print{display:none!important}}
</style></head><body>
<div class="no-print" style="text-align:center;margin-bottom:15px">
<button onclick="window.print()" style="padding:10px 25px;font-size:14px;background:#1e40af;color:#fff;border:none;border-endadius:6px;cursor:pointer">Print Result Sheet</button>
<button onclick="window.close()" style="padding:10px 25px;font-size:14px;background:#666;color:#fff;border:none;border-endadius:6px;cursor:pointer;margin-left:10px">Close</button>
</div>
<div class="page">
<div class="header">
<h1>Barak Upatyaka Banga Sahitya O Sanskriti Sammelan</h1>
<h2>DISTANCE EDUCATION CENTRE, SILCHAR</h2>
</div>
<div class="title">CONSOLIDATED RESULT SHEET</div>
<div class="title" style="font-size:13px">Diploma Course in Bengali Language (DCBL)</div>
<div class="summary">
Total: <b>\${sorted.length}</b> | Passed: <b style="color:green">\${passCount}</b> |
Failed: <b style="color:red">\${failCount}</b> | Pass%: <b>\${pct}%</b> |
Date: <b>\${formatUniversalDate(new Date())}</b>
</div>
<table>
<tr><th>Sl</th><th>Roll</th><th>Number</th><th>Candidate Name</th><th>P-I</th><th>P-II</th><th>P-III</th><th>P-IV</th><th>Total</th><th>%</th><th>Grade</th><th>Result</th></tr>
\${rows}
</table>
<div class="footer">
<p>Date of Publication: \${formatUniversalDate(new Date())}</p>
<p style="margin-top:40px">___________________________<br/>Controller of Examinations</p>
</div>
</div></body></html>`;

    return new NextResponse(html, {
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (e: any) {
    return new NextResponse("<h2>Error loading the result sheet.</h2>", { status: 500 });
  }
}