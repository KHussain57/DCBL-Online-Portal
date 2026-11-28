

/**Admin Print Hub Page**/

/**src/app/admin/print-hub/page.tsx**/
"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHeadset,
  faBars,
  faTimes,
  faTachometerAlt,
  faDatabase,
  faPrint,
  faArrowLeft,
  faSearch,
  faSlidersH,
  faExternalLinkAlt,
  faReceipt,
  faIdCard,
  faFileAlt,
  faSyncAlt,
  faGraduationCap,
  faCertificate,
  faUserCheck,
} from "@fortawesome/free-solid-svg-icons";
import {
  generateSERN,
  getExamTitle,
  getEnrolmentNo,
  getAcademicSession,
} from "@/lib/dcblIdentifiers";

export interface CandidateRecord {
  id: string;
  name: string;
  arn: string;             // Admission Registration Number: DAT26-0526
  crn: string;             // Class Roll Number: 10238
  pen: string;             // Programme Enrolment Number: DEC202627238
  academicSession: string; // 2026-27
  fatherName: string;
  motherName: string;
  dob: string;
  gender: string;
  address: string;
  studyCentre: string;
  phone: string;
  email: string;
  // Transaction / Fee defaults
  feeAmount: string;
  feeUtr: string;
  feeDate: string;
  feeMode: string;
}

const mockCandidates: CandidateRecord[] = [
  {
    id: "1",
    name: "SUMIT CHANDA",
    arn: "DAT26-0526",
    crn: "10238",
    pen: "DEC202627238",
    academicSession: "2026-27",
    fatherName: "SURESH CHANDA",
    motherName: "MINATI CHANDA",
    dob: "15 March 2002",
    gender: "MALE",
    address: "Banga Bhawan Road, Tarapur, Silchar - 788001, Cachar, Assam",
    studyCentre: "Silchar Banga Bhawan (01)",
    phone: "98765 43210",
    email: "sumit.chanda@gmail.com",
    feeAmount: "Rs. 300/-",
    feeUtr: "TXN_DCBL_10238_MSPC",
    feeDate: "27 December 2026",
    feeMode: "ONLINE",
  },
  {
    id: "2",
    name: "PRIYA BHATTACHARJEE",
    arn: "DAT26-0088",
    crn: "10062",
    pen: "DEC202627062",
    academicSession: "2026-27",
    fatherName: "PRADIP BHATTACHARJEE",
    motherName: "ANITA BHATTACHARJEE",
    dob: "22 July 2001",
    gender: "FEMALE",
    address: "Station Road, Ward No. 5, Karimganj - 788710, Assam",
    studyCentre: "Karimganj College Centre (02)",
    phone: "94350 12345",
    email: "priya.b@yahoo.com",
    feeAmount: "Rs. 300/-",
    feeUtr: "TXN_DCBL_10062_MSPC",
    feeDate: "28 December 2026",
    feeMode: "ONLINE",
  },
  {
    id: "3",
    name: "RAHUL DEBNATH",
    arn: "DAT25-0310",
    crn: "09215",
    pen: "DEC202526215",
    academicSession: "2025-26",
    fatherName: "RANJIT DEBNATH",
    motherName: "REBA DEBNATH",
    dob: "10 November 2000",
    gender: "MALE",
    address: "Main Road, Near Town Hall, Hailakandi - 788151, Assam",
    studyCentre: "Hailakandi Town Centre (03)",
    phone: "88765 11223",
    email: "rahul.deb@outlook.com",
    feeAmount: "Rs. 300/-",
    feeUtr: "TXN_DCBL_09215_MSPC",
    feeDate: "15 January 2026",
    feeMode: "ONLINE",
  },
];

const MONTHS = [
  { code: "01", name: "January" },
  { code: "02", name: "February" },
  { code: "03", name: "March" },
  { code: "04", name: "April" },
  { code: "05", name: "May" },
  { code: "06", name: "June" },
  { code: "07", name: "July" },
  { code: "08", name: "August" },
  { code: "09", name: "September" },
  { code: "10", name: "October" },
  { code: "11", name: "November" },
  { code: "12", name: "December" },
];

function PrintHubInner() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCand, setSelectedCand] = useState<CandidateRecord>(mockCandidates[0]);

  // Exam Configuration State (Supports all 11 examination chances)
  const [semester, setSemester] = useState<1 | 2>(1);
  const [category, setCategory] = useState<"R" | "A">("R"); // R=Regular, A=Arrear
  const [month, setMonth] = useState("03");
  const [year, setYear] = useState("2027");

  // Live Clock setup
  useEffect(() => {
    setIsMounted(true);
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString("en-IN", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
        }) +
          " " +
          now.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
          })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Generate 16-character alphanumeric SERN without spaces: e.g. DCBL1R0327-10238
  const { semExamRoll, semExamNo, fullSERN } = useMemo(() => {
    const yr2 = year.length >= 2 ? year.slice(-2) : "27";
    return generateSERN(semester, category, month, yr2, selectedCand.crn);
  }, [semester, category, month, year, selectedCand.crn]);

  const monthName = MONTHS.find((m) => m.code === month)?.name || "March";
  const examFullTitle = getExamTitle(semester, category, monthName, year);

  // Standard exam slug: e.g. 1r0327 or 2a0827
  const examSlug = useMemo(() => {
    const yr2 = year.length >= 2 ? year.slice(-2) : "27";
    return `${semester}${category.toLowerCase()}${month}${yr2}`;
  }, [semester, category, month, year]);

  // Dynamically verified PEN and Session
  const dynamicSession = getAcademicSession(selectedCand.crn) || selectedCand.academicSession;
  const dynamicPEN = getEnrolmentNo(selectedCand.crn) || selectedCand.pen;

  // Filter candidates list
  const filteredList = mockCandidates.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.arn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.crn.includes(searchTerm)
  );

  /**
   * Builds dynamic document URL passing all active candidate particulars
   */
  const buildDocUrl = (route: string, extraParams?: Record<string, string>) => {
    const params = new URLSearchParams({
      // Primary Identifiers
      crn: selectedCand.crn,
      arn: selectedCand.arn,
      pen: dynamicPEN,
      session: dynamicSession,

      // Personal Particulars
      name: selectedCand.name,
      father: selectedCand.fatherName,
      mother: selectedCand.motherName,
      dob: selectedCand.dob,
      gender: selectedCand.gender,
      address: selectedCand.address,
      mobile: selectedCand.phone,
      email: selectedCand.email,
      centre: selectedCand.studyCentre,

      // Examination Details
      sem: semester.toString(),
      cat: category,
      month: month,
      year: year,
      semExamRoll: semExamRoll,
      semExamNo: semExamNo,
      sern: fullSERN, // DCBL1R0327-10238 (16 chars without space)
      examName: examFullTitle,
      examSlug: examSlug,

      // Fee Particulars
      fee: selectedCand.feeAmount,
      tid: selectedCand.feeUtr,
      tdate: selectedCand.feeDate,
      feeMode: selectedCand.feeMode,

      // Extra overrides if provided
      ...extraParams,
    });

    return `${route}?${params.toString()}`;
  };

  const handleOpenDoc = (route: string, extraParams?: Record<string, string>) => {
    const url = buildDocUrl(route, extraParams);
    window.open(url, "_blank");
  };

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      {/* 1. TOP BAR */}
      <div
        className="text-white small py-2 px-3 d-flex justify-content-center justify-content-md-between align-items-center flex-wrap gap-2 text-center shadow-sm"
        style={{ backgroundColor: "var(--dcbl-steel-blue)", zIndex: 1030 }}
      >
        <span>
          <small>
            <FontAwesomeIcon icon={faHeadset} className="me-2" />
            Help Desk: 70028 54548 (11 AM - 3 PM, Working Days)
          </small>
        </span>
        <span className="font-monospace" style={{ color: "#D9C7B4" }} aria-live="polite">
          {isMounted ? currentTime : "Loading clock..."}
        </span>
      </div>

      {/* 2. HEADER */}
      <header
        className="sticky-top border-bottom shadow-sm py-2"
        style={{ backgroundColor: "var(--dcbl-cream)", zIndex: 1020 }}
      >
        <div className="container d-flex justify-content-center align-items-center position-relative">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="btn btn-sm btn-outline-dark btn-light d-md-none position-absolute start-0 ms-2 ms-sm-3"
            aria-label="Toggle Navigation Menu"
          >
            <FontAwesomeIcon icon={faBars} />
          </button>
          <Link href="/" aria-label="DCBL Online Portal — Home" className="d-inline-block text-center">
            <Image
              src="/brand-name-dcbl-portal.png"
              alt="DCBL Online Portal"
              width={375}
              height={75}
              priority
              className="header-brand-logo"
            />
          </Link>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
          style={{ zIndex: 1050 }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="bg-white h-100 shadow p-4"
            style={{ width: "280px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center pb-3 border-bottom mb-3">
              <h6 className="fw-bold text-primary mb-0">Admin Menu</h6>
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setMobileMenuOpen(false)}
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>
            <div className="list-group list-group-flush">
              <Link href="/admin/dashboard" className="list-group-item list-group-item-action py-2">
                <FontAwesomeIcon icon={faTachometerAlt} className="me-2 text-primary" /> Dashboard
              </Link>
              <Link href="/admin/file-manager" className="list-group-item list-group-item-action py-2">
                <FontAwesomeIcon icon={faDatabase} className="me-2 text-info" /> File Manager
              </Link>
              <Link href="/admin/print-hub" className="list-group-item list-group-item-action active py-2">
                <FontAwesomeIcon icon={faPrint} className="me-2" /> Print Hub
              </Link>
              <Link href="/" className="list-group-item list-group-item-action py-2">
                <FontAwesomeIcon icon={faArrowLeft} className="me-2 text-muted" /> Return to Home
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN BODY */}
      <main className="bg-light flex-grow-1 py-4">
        <div className="container-fluid px-lg-5">
          {/* Header Banner */}
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-body p-4 bg-white rounded-3">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div>
                  <span className="badge bg-danger mb-2">ADMIN EMERGENCY DESK</span>
                  <h1 className="h4 fw-bold text-dark mb-1">
                    Print Hub: Examination &amp; Identifier Dispatch
                  </h1>
                  <p className="text-muted small mb-0">
                    Manage candidate identifiers (ARN, CRN, PEN) and generate 16-character SERN (<code>DCBL1R0327-10238</code>) across all 11 examination chances.
                  </p>
                </div>
                <div className="d-flex gap-2">
                  <Link href="/admin/dashboard" className="btn btn-outline-secondary btn-sm fw-semibold">
                    <FontAwesomeIcon icon={faTachometerAlt} className="me-1" /> Dashboard
                  </Link>
                  <Link href="/admin/file-manager" className="btn btn-outline-primary btn-sm fw-semibold">
                    <FontAwesomeIcon icon={faDatabase} className="me-1" /> File Manager
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* 1. Candidate Search */}
            <div className="col-lg-4">
              <div className="card shadow-sm border-0 h-100">
                <div className="card-header bg-white py-3">
                  <h2 className="h6 fw-bold mb-0 text-primary">
                    <FontAwesomeIcon icon={faSearch} className="me-2" />1. Search Candidate Record
                  </h2>
                </div>
                <div className="card-body p-3">
                  <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Search Name, ARN, or CRN..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <div className="list-group list-group-flush overflow-auto" style={{ maxHeight: "460px" }}>
                    {filteredList.map((cand) => (
                      <button
                        key={cand.id}
                        type="button"
                        onClick={() => setSelectedCand(cand)}
                        className={`list-group-item list-group-item-action p-3 mb-2 rounded border text-start ${
                          selectedCand.id === cand.id ? "bg-primary-subtle border-primary" : "bg-white"
                        }`}
                      >
                        <div className="fw-bold">{cand.name}</div>
                        <div className="small text-muted">CRN: {cand.crn} | ARN: {cand.arn}</div>
                        <div className="small text-muted font-monospace">{getEnrolmentNo(cand.crn)}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Selection & Examination Configuration */}
            <div className="col-lg-8">
              <div className="card shadow-sm border-0 mb-4">
                <div className="card-header bg-white py-3">
                  <h2 className="h6 fw-bold mb-0 text-success">
                    <FontAwesomeIcon icon={faUserCheck} className="me-2" />2. Candidate Dossier &amp; SERN Configuration
                  </h2>
                </div>
                <div className="card-body p-4">
                  {/* 3 Permanent Candidate Identifiers */}
                  <div className="row g-3 mb-4">
                    <div className="col-md-4">
                      <label className="small text-muted fw-bold">Admission Reg No (ARN)</label>
                      <div className="p-2 bg-light border rounded font-monospace fw-bold text-primary">
                        {selectedCand.arn}
                      </div>
                    </div>
                    <div className="col-md-4">
                      <label className="small text-muted fw-bold">Class Roll No (CRN)</label>
                      <div className="p-2 bg-light border rounded font-monospace fw-bold text-dark">
                        {selectedCand.crn}
                      </div>
                    </div>
                    <div className="col-md-4">
                      <label className="small text-muted fw-bold">Programme Enrolment (PEN)</label>
                      <div className="p-2 bg-light border rounded font-monospace fw-bold text-dark">
                        {dynamicPEN}
                      </div>
                    </div>
                  </div>

                  {/* Candidate Personal Details Preview */}
                  <div className="p-2 mb-3 bg-light rounded border small">
                    <strong>Selected Candidate:</strong> <span className="text-uppercase fw-bold text-primary">{selectedCand.name}</span> | 
                    Father: <span className="text-uppercase">{selectedCand.fatherName}</span> | 
                    Session: <span className="fw-bold">{dynamicSession}</span> | 
                    Mobile: <span>{selectedCand.phone}</span>
                  </div>

                  {/* Examination Chance Selector */}
                  <div className="p-3 bg-warning-subtle rounded border border-warning">
                    <h3 className="h6 fw-bold mb-3 text-dark">
                      <FontAwesomeIcon icon={faSlidersH} className="me-2" />Target Examination Chance (1 to 11 Attempts)
                    </h3>

                    <div className="row g-3">
                      <div className="col-md-3">
                        <label className="form-label small fw-bold">Semester</label>
                        <select
                          className="form-select form-select-sm"
                          value={semester}
                          onChange={(e) => setSemester(Number(e.target.value) as 1 | 2)}
                        >
                          <option value={1}>First</option>
                          <option value={2}>Second</option>
                        </select>
                      </div>

                      <div className="col-md-3">
                        <label className="form-label small fw-bold">Category</label>
                        <select
                          className="form-select form-select-sm"
                          value={category}
                          onChange={(e) => setCategory(e.target.value as "R" | "A")}
                        >
                          <option value="R">Regular (R)</option>
                          <option value="A">Arrears (A)</option>
                        </select>
                      </div>

                      <div className="col-md-3">
                        <label className="form-label small fw-bold">Month</label>
                        <select
                          className="form-select form-select-sm"
                          value={month}
                          onChange={(e) => setMonth(e.target.value)}
                        >
                          {MONTHS.map((m) => (
                            <option key={m.code} value={m.code}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-md-3">
                        <label className="form-label small fw-bold">Year</label>
                        <input
                          type="text"
                          maxLength={4}
                          className="form-control form-control-sm"
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* 16-Character Alphanumeric SERN Result Box */}
                    <div className="mt-3 pt-3 border-top border-warning text-center">
                      <div className="small text-muted text-uppercase fw-bold mb-1">
                        Semester Examination Roll Number (SERN) [16-Character Alphanumeric without space]
                      </div>
                      <div className="h3 mb-1 text-danger font-monospace fw-bold tracking-wide">
                        {fullSERN}
                      </div>
                      <div className="small text-dark">
                        Roll: <strong className="font-monospace text-primary">{semExamRoll}</strong> (10 chars) &nbsp;|&nbsp;
                        Number: <strong className="font-monospace text-primary">{semExamNo}</strong> (5 chars) &nbsp;|&nbsp;
                        Slug: <strong className="font-monospace text-success">{examSlug}</strong>
                      </div>
                      <div className="small text-dark mt-2 fw-semibold">
                        Examination: <span className="fst-italic text-secondary">&ldquo;{examFullTitle}&rdquo;</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Official Document Generator */}
              <div className="card shadow-sm border-0">
                <div className="card-header bg-white py-3">
                  <h2 className="h6 fw-bold mb-0 text-dark">
                    <FontAwesomeIcon icon={faPrint} className="me-2" />3. Official Document Generator (Dispatched with Verified Identifiers)
                  </h2>
                </div>
                <div className="card-body p-4">
                  <div className="row g-3">
                    {/* Doc 1: Admission Slip */}
                    <div className="col-md-6">
                      <button
                        type="button"
                        onClick={() => handleOpenDoc("/candidate/documents/admission-slip")}
                        className="btn btn-outline-primary w-100 text-start py-3 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <div className="fw-bold"><FontAwesomeIcon icon={faReceipt} className="me-2" />1. Admission Slip</div>
                          <div className="small opacity-75">ARN: {selectedCand.arn} | CRN: {selectedCand.crn}</div>
                        </div>
                        <FontAwesomeIcon icon={faExternalLinkAlt} className="text-muted" />
                      </button>
                    </div>

                    {/* Doc 2: DAT Admit Card */}
                    <div className="col-md-6">
                      <button
                        type="button"
                        onClick={() => handleOpenDoc("/candidate/documents/dat-admit-card")}
                        className="btn btn-outline-danger w-100 text-start py-3 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <div className="fw-bold"><FontAwesomeIcon icon={faIdCard} className="me-2" />2. DAT Admit Card</div>
                          <div className="small opacity-75">Admission Test Hall Ticket (ARN: {selectedCand.arn})</div>
                        </div>
                        <FontAwesomeIcon icon={faExternalLinkAlt} className="text-muted" />
                      </button>
                    </div>

                    {/* Doc 3: Semester Admit Card */}
                    <div className="col-md-6">
                      <button
                        type="button"
                        onClick={() => handleOpenDoc("/candidate/documents/sem-admit-card")}
                        className="btn btn-outline-danger w-100 text-start py-3 shadow-sm border-2 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <div className="fw-bold"><FontAwesomeIcon icon={faIdCard} className="me-2" />3. Semester Admit Card</div>
                          <div className="small text-danger fw-bold font-monospace">SERN: {fullSERN}</div>
                        </div>
                        <FontAwesomeIcon icon={faExternalLinkAlt} className="text-danger" />
                      </button>
                    </div>

                    {/* Doc 4: Semester Exam Fee Receipt */}
                    <div className="col-md-6">
                      <button
                        type="button"
                        onClick={() => handleOpenDoc("/candidate/documents/sem-exam-fee-receipt")}
                        className="btn btn-outline-success w-100 text-start py-3 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <div className="fw-bold"><FontAwesomeIcon icon={faReceipt} className="me-2" />4. Exam Fee Receipt</div>
                          <div className="small opacity-75">{examFullTitle}</div>
                        </div>
                        <FontAwesomeIcon icon={faExternalLinkAlt} className="text-muted" />
                      </button>
                    </div>

                    {/* Doc 5: Provisional Mark Sheet */}
                    <div className="col-md-6">
                      <button
                        type="button"
                        onClick={() => handleOpenDoc("/candidate/documents/sem-mark-sheets")}
                        className="btn btn-outline-primary w-100 text-start py-3 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <div className="fw-bold"><FontAwesomeIcon icon={faFileAlt} className="me-2" />5. Provisional Mark Sheet (PMS)</div>
                          <div className="small font-monospace opacity-75">{fullSERN}</div>
                        </div>
                        <FontAwesomeIcon icon={faExternalLinkAlt} className="text-muted" />
                      </button>
                    </div>

                    {/* Doc 6: Re-checked PMS */}
                    <div className="col-md-6">
                      <button
                        type="button"
                        onClick={() => handleOpenDoc("/candidate/documents/sem-recheck-pms")}
                        className="btn btn-outline-warning text-dark w-100 text-start py-3 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <div className="fw-bold"><FontAwesomeIcon icon={faSyncAlt} className="me-2" />6. Re-checked PMS</div>
                          <div className="small font-monospace opacity-75">Post-Rescrutiny ({fullSERN})</div>
                        </div>
                        <FontAwesomeIcon icon={faExternalLinkAlt} className="text-muted" />
                      </button>
                    </div>

                    {/* Doc 7: MSPC Application Form */}
                    <div className="col-md-6">
                      <button
                        type="button"
                        onClick={() => handleOpenDoc("/candidate/documents/mspc-application-form")}
                        className="btn btn-outline-info text-dark w-100 text-start py-3 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <div className="fw-bold"><FontAwesomeIcon icon={faGraduationCap} className="me-2" />7. MSPC Application Form</div>
                          <div className="small opacity-75">CRN: {selectedCand.crn} | PEN: {dynamicPEN}</div>
                        </div>
                        <FontAwesomeIcon icon={faExternalLinkAlt} className="text-muted" />
                      </button>
                    </div>

                    {/* Doc 8: Diploma Application Form */}
                    <div className="col-md-6">
                      <button
                        type="button"
                        onClick={() => handleOpenDoc("/candidate/documents/diploma-application-form")}
                        className="btn btn-outline-success w-100 text-start py-3 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <div className="fw-bold"><FontAwesomeIcon icon={faCertificate} className="me-2" />8. Diploma Application Form</div>
                          <div className="small opacity-75">Final Certificate Issuance Form</div>
                        </div>
                        <FontAwesomeIcon icon={faExternalLinkAlt} className="text-muted" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 4. FOOTER */}
      <footer className="text-white py-4 mt-auto" style={{ backgroundColor: "var(--dcbl-steel-blue)", zIndex: 1020 }}>
        <div className="container text-center small">
          <p className="text-white fw-bold mb-1">DCBL Online Portal &bull; Distance Education Centre</p>
          <p className="mb-1">Barak Upatyaka Banga Sahitya O Sanskriti Sammelan &bull; Banga Bhawan, Silchar - 788001</p>
          <p className="text-white-50 mb-0">&copy; {new Date().getFullYear()} All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default function AdminPrintHubPage() {
  return (
    <Suspense fallback={<div className="p-4 text-center">Loading DCBL Print Hub...</div>}>
      <PrintHubInner />
    </Suspense>
  );
}