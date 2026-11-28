import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/demo-store";
import { formatUniversalDate } from "@/lib/date-utils";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function readAllSettings(): Record<string, string> {
  try {
    const file = path.join(process.cwd(), "data", "settings.json");
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, "utf8") || "{}");
    }
  } catch {}

  if (store && typeof (store as any).getSettings === "function") {
    return (store as any).getSettings() as unknown as Record<string, string>;
  }
  return {};
}

function venueForCentre(centre: string, settings: Record<string, string>) {
  const c = (centre || "").toUpperCase();
  if (c.includes("SILCHAR")) return settings.venue_silchar || "Banga Bhawan, Silchar";
  if (c.includes("SRIBHUMI") || c.includes("KARIMGANJ"))
    return settings.venue_sribhumi || "District Library Auditorium, Sribhumi";
  if (c.includes("HAILAKANDI")) return settings.venue_hailakandi || "Women's College, Hailakandi";
  return centre || "Banga Bhawan, Silchar";
}

function buildAdmitCardHtml(reg: any, settings: Record<string, string>) {
  const examName = settings.exam_name || "DCBL Admission Test";
  const examDateRaw = settings.exam_date || "To be announced";
  const examDate = examDateRaw !== "To be announced" ? formatUniversalDate(examDateRaw) : "To be announced";
  const examTime = settings.exam_time || "To be announced";
  const year = settings.admission_year || "2026";
  const venue = venueForCentre(reg.examCentre || reg.course || "", settings);
  const regNo = reg.registrationNumber || reg.registrationNo || reg.applicationNumber || "?";
  const dobFormatted = formatUniversalDate(reg.dateOfBirth || reg.dob);
  const issueDate = formatUniversalDate(new Date());

 return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>DCBL Admit Card 2026</title>
<script src="https://cdn.tailwindcss.com"></script>
<style>
  @page { size: Letter; margin: 0.4in; }
  @media print {
    body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .no-print { display: none !important; }
    .page { box-shadow: none !important; margin: 0 !important; width: 100% !important; min-height: auto; }
  }
  body { font-family: Georgia, 'Times New Roman', serif; }
  .page { width: 8.5in; min-height: 10.9in; }
  .sans { font-family: Arial, Helvetica, sans-serif; }
.page-margin{margin: 12px 12px; padding:12px 12px}
    .footer {
      border-top: 1px solid #cbd5e1;
      color: #000000;
      line-height: 1.0; text-align: center;
    }
      .fs-8{font-size: 8px;}
      .fs-9{font-size: 9px;}
      .fs-10{font-size: 10px;}
      .fs-11{font-size: 11px;}
      .fs-12{font-size: 12px;}
      .fs-14{font-size: 14px;}
      .fs-16{font-size: 16px;}
      .fs-18{font-size: 18px;}
      .fs-20{font-size: 20px;}
      .fs-22{font-size: 22px;}
      .fs-24{font-size: 24px;}
      
      
      .fw-normal{font-weight:normal}
      .fw-bold{font-weight:bold;}
      .fw-100{font-weight: 100;}
      .fw-200{font-weight: 100;}
      .fw-light{font-weight: 100;}
      .fw-normal{font-weight: 100;}
      .fw-medium{font-weight: 100;}
      .fw-semibold{font-weight: 100;}
      .fw-700{font-weight: 100;}
      
      .mt-1{margin-top: 1px;}
      .mt-2{margin-top: 2px;}
      .mt-3{margin-top: 3px;}
      .mt-4{margin-top: 4px;}
      .mt-5{margin-top: 5px;}
      .mt-4{margin-top: 6px;}
      
      .mb-1{margin-top: 1px;}
      .mb-2{margin-top: 2px;}
      .mb-3{margin-top: 3px;}
      .mb-4{margin-top: 4px;}
      .mb-5{margin-top: 5px;}
      .mb-4{margin-top: 6px;}
      
      .pt-1{padding-top: 1px;}
      .pt-2{padding-top: 2px;}
      .pt-3{padding-top: 3px;}
      .pt-4{padding-top: 4px;}
      .pt-5{padding-top: 5px;}
      .pt-4{padding-top: 6px;}
      
      .pb-1{padding-bottom: 1px;}
      .pb-2{padding-bottom: 2px;}
      .pb-3{padding-bottom: 3px;}
      .pb-4{padding-bottom: 4px;}
      .pb-5{padding-bottom: 5px;}
      .pb-4{padding-bottom: 6px;}

    .toolbar {
      max-width: 800px;
      margin: 0 auto 16px;
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }
    .toolbar button {
      background: #1d4ed8;
      color: #fff;
      border: 0;
      border-endadius: 8px;
      padding: 10px 16px;
      font-weight: 600;
      cursor: pointer;
    }
    .toolbar button.secondary {
      background: #475569;
    }
@media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .card { border-endadius: 0; }
    }

 .admit-card-border-1 {2px solid #000000;
      border-endadius: 16px;}
.admit-card-border border-2 {2px solid #000000;
      border-endadius: 0;}
    .row {
      display: grid;
      grid-template-columns: 220px 1fr;
      font-size: 16px;
    }
    .row .label { color: #000000; font-weight: 500; }
    .row .value { color: #000000; font-weight: 700; padding-left: 30px}



</style>
</head>

<body class="bg-light mx-5 px-5 flex justify-content-center">

<div class="page bg-white mx-5 px-5 pt-5 flex flex-column">

  <!-- HEADER -->
  <div class="border admit-card-border-1 border-bottomlack p-4">
    <div class="flex align-items-center gap-4">
      <img src="/dec_round_seal.png" alt="DEC" onerror="this.style.display='none'" class="w-20 h-20 object-fit-contain">
      <div class="flex-fill text-center text-dark">
        <h1 class="fs-4">Barak Upatyaka Banga Sahitya O Sanskriti Sammelan</h1>
        <h2 class="fs-4 fw-bold tracking-wide">DISTANCE EDUCATION CENTRE</h2>
        <p class="text-md fw-semibold mt-0.5">Banga Bhawan, Silchar - 788001</p>
      </div>
    </div>
  </div>

  <!-- COURSE BAR -->
  <div class="border admit-card-border border-2 border-bottomlack text-center mt-1 py-1.5">
    <p class="fs-5 text-dark">Diploma Course in Bengali Language (<b>DCBL</b>) ::: Academic2 Session: <b>${year}-${String((parseInt(year) + 1) % 100).padStart(2, "0")}</b></p>
  </div>

  <!-- TITLE ROW -->
  <div class="flex align-items-center justify-content-between">
    <!-- Photo box -->
    <div class="w-28 h-36 border border-2 border-bottomlack flex align-items-center justify-content-center text-center p-4">
      <p class="fs-6 text-body sans">Affix recent passport size photograph</p>
    </div>
    <!-- Title -->
    <div class="text-center flex-fill p-4">
      <p class="fs-3 fw-bold">${examName}</p>
      <p class="fs-3 fw-bold tracking-wider mt-2">ADMIT CARD</p>
      <p class="mt-3 text-md">Registration Number:</p>
      <p class="fs-3 fw-bold sans">${regNo}</p>
    </div>
    <!-- Warning box -->
    <div class="w-28 border border-bottomlack p-4 text-center">
      <p class="text-[11px] sans leading-snug text-dark">Mobile phones and electronic gadgets are strictly prohibited inside the Examination Hall.</p>
    </div>
  </div>

  <!-- CANDIDATE DETAILS -->
  <div class="px-5 py-1 mb-1">
    <p class="fs-6 fw-bold text-black border-bottom border-secondary-subtle pb-1">CANDIDATE DETAILS</p>
<div class="row"><div class="label">Name :</div><div class="value sans text-1 fs-18 fw-bold">${reg.fullName || "—"}</div></div>  
<div class="row"><div class="label">Date of Birth :</div><div class="value sans text-1 fs-16">${dobFormatted}</div></div>
<div class="row"><div class="label">Mother's Name :</div><div class="value sans text-1 fs-16">${reg.motherName || "—"}</div></div>  
<div class="row"><div class="label">Father's Name :</div><div class="value sans text-1 fs-16">${reg.fatherName || "—"}</div></div> 

  </div>

  <!-- EXAMINATION DETAILS -->
  <div class="px-5 py-1 mb-1">
    <p class="fs-6 fw-bold text-black border-bottom border-secondary-subtle pb-1">EXAMINATION DETAILS</p>
<div class="row"><div class="label">Examination :</div><div class="value sans text-1 fs-16">${examName}</div></div>  
<div class="row"><div class="label">Registration No. :</div><div class="value sans text-1 fs-18">${regNo}</div></div> 
<div class="row"><div class="label">Examination Centre :</div><div class="value sans text-1 fs-16">${reg.examCentre || "—"}</div></div>    
<div class="row"><div class="label">Venue :</div><div class="value sans text-1 fs-16">${venue}</div></div>
<div class="row"><div class="label">Date & time of Examination :</div><div class="value sans text-1 fs-18 fw-bold">${examDate}&nbsp;&nbsp;(${examTime})</div></div>

  <!-- INSTRUCTIONS -->
  <div class="px-5 py-1 mb-1">
    <p class="fs-6 fw-bold text-black border-bottom border-secondary-subtle pb-1">INSTRUCTIONS TO ALL CANDIDATES</p>
    <p class="fs-6 fw-bold text-black">Candidates must bring:</p>
    <p class="fs-6 text-black">(i) Printed Admit Card with photo afposition-fixed, (ii) Original Valid Photo ID Card and (iii) Blue/Black Ball Pen.</p>

    <p class="fs-6 fw-bold mt-1 text-black">General Instructions:</p>
    <ul class="fs-6 list-disc ps-5 space-y-0.5 leading-snug text-black">
      <li>Digital copies or photocopies of the Admit Card or ID Card will <b>not</b> be accepted.</li>
      <li>Candidates found using Unfair Means or engaging in any form of dishonesty during the examination will be immediately expelled and disqualified from further consideration for admission to the DCBL programme.</li>
      <li>Mobile phones, smart/electronic watches/gadgets are strictly forbidden. Possessing such item/device inside the examination hall — whether it is switched off, active, or unused will be treated as an act of Unfair Means.</li>
      <li>Candidates are not permitted to bring any printed materials other than the Admit Card and Photo ID Card.</li>
      <li>Candidates are advised not to bring valuable personal belongings to the examination venue.</li>
      <li><b>Any corrections in the Admit Card will be made on the day of the examination.</b></li>
    </ul>
  </div>

  <!-- FOOTER -->
 <div class="px-5 py-1 mb-1">
  <div class="flex justify-content-between align-items-end">
    <div>
      <p class="fs-6 text-black fw-bold">Arrival &amp; Departure:</p>
      <ul class="fs-6 text-black list-disc ps-5 leading-snug">
        <li>Candidates must arrive at the venue between 10:30 AM and 11:30 AM.</li>
        <li>The main gate will close strictly at 11:30 AM.</li>
        <li>No candidate will be permitted to enter the venue/hall after 11:30 AM and<br/>leave the hall before 12:30 PM.</li>
      </ul>
    </div>
    <div class="text-center">
      <p><img src="/assets/signature-kabir-hussain-coe.png" width="120" height="70" alt=""/>
</p>
      <div class="border-top border-gray-500 pt-0.5">

      </div>
</div></div>
    <div class="footer fs-6 text-center text-black">
      ■ Please retain your Admit Card for future stages of the admission process. ■
    </div>
  </div>
   <div class="toolbar">  
    <button onclick="window.print()">Print / Save PDF</button>
    <button class="secondary" onclick="window.close()">Close</button>
  </div> 
  
</body>
</html>
`;
}

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const rawRegNo =
      searchParams.get("registrationNumber") ||
      searchParams.get("reg") ||
      searchParams.get("registrationNo") ||
      "";
    const rawMobile = searchParams.get("mobile") || "";

    const regNoClean = decodeURIComponent(rawRegNo).trim();
    const mobileClean = rawMobile.trim();

    let allRegs: any[] = [];
    try {
      const file = path.join(process.cwd(), "data", "registrations.json");
      if (fs.existsSync(file)) {
        allRegs = JSON.parse(fs.readFileSync(file, "utf8") || "[]");
      }
    } catch {}

    if (allRegs.length === 0 && typeof (store as any)?.getRegistrations === "function") {
      try {
        allRegs = (store as any).getRegistrations();
      } catch {}
    }

    if (allRegs.length === 0 && Array.isArray((store as any).students)) {
      allRegs = (store as any).students;
    }

    const cleanStr = (s: string) => String(s || "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    const targetClean = cleanStr(regNoClean);

    const reg = allRegs.find((r: any) => {
      const rNo = cleanStr(r.registrationNumber || r.registrationNo || r.applicationNumber || "");
      const rMob = String(r.mobile || r.mobileNumber || r.phone || "").trim();

      if (targetClean && rNo === targetClean) return true;
      if (mobileClean && rMob === mobileClean) return true;
      return false;
    });

    if (!reg) {
      return new NextResponse(
        `<div style="font-family:sans-serif; padding:50px; text-align:center; color:#1e293b;">
          <h2>Admit Card Record Not Found</h2>
          <p>No registration record found for <strong>${regNoClean || mobileClean}</strong>.</p>
          <p style="font-size:13px; color:#64748b;">Please verify your registration number and try again.</p>
        </div>`,
        { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    }

    const settings = readAllSettings();
    const html = buildAdmitCardHtml(reg, settings);

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error: any) {
    console.error("Admit card error:", error);
    return new NextResponse(
      `<div style="font-family:sans-serif; padding:50px; text-align:center; color:#dc2626;">
        <h2>Error Loading Admit Card</h2>
        <p>${error?.message || "Internal server error"}</p>
      </div>`,
      { status: 500, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
}