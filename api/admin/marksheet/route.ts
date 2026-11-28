import { NextRequest, NextResponse } from "next/server";

import { verifyAdminToken, unauthorizedResponse } from "@/lib/admin-auth";
import { formatUniversalDate } from "@/lib/date-utils";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RESULTS_FILE = path.join(process.cwd(), "data", "exam-results.json");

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
    const { searchParams } = new URL(req.url);
    const roll = (searchParams.get("roll") || "").replace(/\D/g, "").padStart(5, "0");
    if (!roll) return new NextResponse("<h2>Roll number required</h2>", { status: 400 });

    let results: any[] = [];
    if (fs.existsSync(RESULTS_FILE)) {
      results = JSON.parse(fs.readFileSync(RESULTS_FILE, "utf8") || "[]");
    }

    const r = results.find((x) => String(x.classRollNumber).replace(/\D/g, "").padStart(5, "0") === roll);
    if (!r) return new NextResponse("<h2>Result not found for this roll number</h2>", { status: 404 });

    const sc = r.status === "PASS" ? "#16a34a" : "#dc2626";
    const p = (v: number) => v >= 30 ? "green" : "red";
    const pf = (v: number) => v >= 30 ? "P" : "F";

    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"/><title>Mark Sheet - ${r.classRollNumber}</title>
<style>
*{box-sizing:border-bottomox}body{font-family:"Times New Roman",serif;background:#fff;padding:40px;color:#000}
.page{max-width:750px;margin:0 auto;border:3px double #000;padding:30px}
.header{text-align:center;border-bottom:2px solid #000;padding-bottom:15px;margin-bottom:20px}
.header h1{margin:0;font-size:20px}.header h2{margin:5px 0 0;font-size:16px}.header p{margin:3px 0;font-size:12px}
.title{text-align:center;font-size:18px;font-weight:bold;margin:15px 0;text-decoration:text-decoration-underline}
.info{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;margin-bottom:20px}
.info b{color:#333}
table{width:100%;border-collapse:collapse;margin:15px 0;font-size:13px}
th,td{border:1px solid #000;padding:10px;text-align:center}th{background:#f0f0f0;font-weight:bold}
.result{text-align:center;font-size:16px;font-weight:bold;margin:20px 0;padding:10px;border:2px solid ${sc};color:${sc}}
.footer{display:flex;justify-content:space-between;margin-top:60px;font-size:12px}
.footer div{text-align:center;min-width:150px}.footer .line{border-top:1px solid #000;margin-top:50px;padding-top:5px}
@media print{body{padding:10px}.no-print{display:none!important}}
</style></head><body>
<div class="no-print" style="text-align:center;margin-bottom:15px">
<button onclick="window.print()" style="padding:10px 25px;font-size:14px;background:#1e40af;color:#fff;border:none;border-endadius:6px;cursor:pointer">Print Mark Sheet</button>
<button onclick="window.close()" style="padding:10px 25px;font-size:14px;background:#666;color:#fff;border:none;border-endadius:6px;cursor:pointer;margin-left:10px">Close</button>
</div>
<div class="page">
<div class="header">
<h1>Barak Upatyaka Banga Sahitya O Sanskriti Sammelan</h1>
<h2>DISTANCE EDUCATION CENTRE</h2>
<p>Banga Bhawan, Arunkumar Chanda Road, Sadarghat, Silchar - 788001</p>
</div>
<div class="title">OFFICIAL MARK SHEET</div>
<div class="title" style="font-size:14px">Diploma Course in Bengali Language (DCBL)</div>
<div class="info">
<div><b>Roll:</b> ${r.rollPrefix || "DCBL-REG"}</div><div><b>Number:</b> ${r.classRollNumber}</div>
<div><b>Registration No:</b> ${r.regNo}</div>
<div><b>Candidate Name:</b> ${r.fullName}</div>
<div><b>Father's Name:</b> ${r.fatherName}</div>
<div><b>Mother's Name:</b> ${r.motherName}</div>
<div><b>Date of Issue:</b> ${formatUniversalDate(new Date())}</div>
</div>
<table>
<tr><th>Paper</th><th>Subject</th><th>Full Marks</th><th>Marks Obtained</th><th>Pass Marks</th><th>Result</th></tr>
<tr><td>Paper-I</td><td>Bengali Prose & Poetry</td><td>100</td><td>${r.paper1}</td><td>30</td><td style="color:${p(r.paper1)};font-weight:bold">${pf(r.paper1)}</td></tr>
<tr><td>Paper-II</td><td>Bengali Grammar & Composition</td><td>100</td><td>${r.paper2}</td><td>30</td><td style="color:${p(r.paper2)};font-weight:bold">${pf(r.paper2)}</td></tr>
<tr><td>Paper-III</td><td>Bengali Literature & Culture</td><td>100</td><td>${r.paper3}</td><td>30</td><td style="color:${p(r.paper3)};font-weight:bold">${pf(r.paper3)}</td></tr>
<tr><td>Paper-IV</td><td>Practical Bengali & Translation</td><td>100</td><td>${r.paper4}</td><td>30</td><td style="color:${p(r.paper4)};font-weight:bold">${pf(r.paper4)}</td></tr>
<tr style="font-weight:bold;background:#f5f5f5"><td colspan="2">TOTAL</td><td>${r.maxTotal}</td><td>${r.total}</td><td>120</td><td></td></tr>
</table>
<div style="text-align:center;font-size:13px;margin:10px 0"><b>Percentage:</b> ${r.percentage}% | <b>Grade:</b> ${r.grade}</div>
<div class="result">${r.status === "PASS" ? "PASSED" : "FAILED"}</div>
<div class="footer">
<div><div class="line">Controller of Examinations</div></div>
<div><div class="line">Chairman, Examination Committee</div></div>
</div>
</div></body></html>`;

    return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  } catch (e: any) {
    return new NextResponse("<h2>Error: " + e.message + "</h2>", { status: 500 });
  }
}

