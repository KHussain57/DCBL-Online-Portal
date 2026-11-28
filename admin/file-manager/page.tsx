"use client";

import React, { useState, useEffect, useMemo } from "react";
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
  faDownload,
  faExclamationTriangle,
  faCheckCircle,
  faInfoCircle,
  faFileCsv,
} from "@fortawesome/free-solid-svg-icons";

type RegisterType =
  | "selection"
  | "students"
  | "applicants"
  | "candidates"
  | "tabulation"
  | "eligibility";

type RegisterDefinition = {
  label: string;
  description: string;
  scope: "session" | "exam";
  suggestedHeaders: string[];
  requiredHeaders: string[];
};

const REGISTERS: Record<RegisterType, RegisterDefinition> = {
  selection: {
    label: "DAT Selection List",
    description: "Candidates selected for admission after the DCBL Admission Test (DAT).",
    scope: "session",
    suggestedHeaders: ["regdNo", "candidateName", "selectionStatus"],
    requiredHeaders: ["regdNo"],
  },
  students: {
    label: "Admitted Students List",
    description: "Students actually admitted through offline admission process (generates CRN and PEN).",
    scope: "session",
    suggestedHeaders: ["regdNo", "classRollNo", "enrolNo", "candidateName"],
    requiredHeaders: ["regdNo", "classRollNo"],
  },
  applicants: {
    label: "Semester Exam Applicants List",
    description: "Students registered before the semester examination form fill-up process.",
    scope: "exam",
    suggestedHeaders: ["classRollNo", "candidateName", "paperI", "paperII", "paperIII", "paperIV"],
    requiredHeaders: ["classRollNo"],
  },
  candidates: {
    label: "Eligible Semester Exam Candidates List",
    description: "Students eligible to appear in the examination (generates 16-character SERN).",
    scope: "exam",
    suggestedHeaders: ["classRollNo", "candidateName", "paperI", "paperII", "paperIII", "paperIV"],
    requiredHeaders: ["classRollNo"],
  },
  tabulation: {
    label: "Semester Exam Tabulation Sheet",
    description: "Official statement of marks with Internal, External, and Pass/Fail result column.",
    scope: "exam",
    suggestedHeaders: ["classRollNo", "candidateName", "paperI", "paperII", "paperIII", "paperIV", "result"],
    requiredHeaders: ["classRollNo"],
  },
  eligibility: {
    label: "MSPC / BDC Eligibility List",
    description: "Students eligible for Mark Sheet-cum-Provisional Certificate (MSPC) and Bengali Diploma Certificate (BDC).",
    scope: "session",
    suggestedHeaders: ["classRollNo", "candidateName", "mspcEligible", "bdcEligible"],
    requiredHeaders: ["classRollNo"],
  },
};

const REGISTER_KEYS: RegisterType[] = [
  "selection",
  "students",
  "applicants",
  "candidates",
  "tabulation",
  "eligibility",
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

type CsvInspection = {
  fileName: string;
  headers: string[];
  rowCount: number;
  warnings: string[];
  errors: string[];
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

/**
 * Standard CSV parser handling quotes, escaped quotes, and line breaks
 */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let afterQuote = false;

  const finishField = () => {
    row.push(field);
    field = "";
    afterQuote = false;
  };

  const finishRow = () => {
    finishField();
    const isBlankRow = row.every((value) => value.trim() === "");
    if (!isBlankRow) {
      rows.push(row);
    }
    row = [];
  };

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
          afterQuote = true;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (afterQuote) {
      if (char === ",") {
        finishField();
        continue;
      }
      if (char === "\n" || char === "\r") {
        if (char === "\r" && text[i + 1] === "\n") {
          i += 1;
        }
        finishRow();
        continue;
      }
      throw new Error("Invalid CSV: unexpected character after closing quote.");
    }

    if (char === '"') {
      if (field.length !== 0) {
        throw new Error("Invalid CSV: quoted field must begin with a quote.");
      }
      inQuotes = true;
      continue;
    }

    if (char === ",") {
      finishField();
      continue;
    }

    if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") {
        i += 1;
      }
      finishRow();
      continue;
    }

    field += char;
  }

  if (inQuotes) {
    throw new Error("Invalid CSV: an opened quoted field was not closed.");
  }

  if (field.length > 0 || row.length > 0 || afterQuote) {
    finishRow();
  }

  return rows;
}

function isValidSession(value: string): boolean {
  const match = /^(\d{4})-(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const startingYear = Number(match[1]);
  const endingYearSuffix = Number(match[2]);
  return (startingYear + 1) % 100 === endingYearSuffix;
}

function getExpectedFileName(
  registerType: RegisterType,
  session: string,
  examSlug: string
): string {
  switch (registerType) {
    case "selection":
      return `selection-list-${session}.csv`;
    case "students":
      return `students-list-${session}.csv`;
    case "applicants":
      return `sem-exam-applicants-list-${examSlug}.csv`;
    case "candidates":
      return `sem-exam-candidates-list-${examSlug}.csv`;
    case "tabulation":
      return `sem-exam-tabulation-sheet-${examSlug}.csv`;
    case "eligibility":
      return `mspc-eligible-candidates-${session}.csv`;
  }
}

function downloadBlankTemplate(registerType: RegisterType) {
  const headers = REGISTERS[registerType].suggestedHeaders;
  const csv = "\uFEFF" + headers.join(",") + "\r\n";
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${registerType}-template.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AdminFileManagerPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  const [registerType, setRegisterType] = useState<RegisterType>("selection");
  const [academicSession, setAcademicSession] = useState("2026-27");
  const [admissionYear, setAdmissionYear] = useState("2026");

  const [examName, setExamName] = useState("First Semester Regular Examination");
  const [semester, setSemester] = useState<"1" | "2">("1");
  const [examType, setExamType] = useState<"R" | "A">("R");
  const [examMonth, setExamMonth] = useState("03");
  const [examYear, setExamYear] = useState("2027");

  const [file, setFile] = useState<File | null>(null);
  const [inspection, setInspection] = useState<CsvInspection | null>(null);
  const [pageError, setPageError] = useState("");
  const [isInspecting, setIsInspecting] = useState(false);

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

  const register = REGISTERS[registerType];
  const validYear = /^\d{4}$/.test(examYear);

  // Exact exam slug: e.g. 1R0327
  const examSlug = validYear
    ? `${semester}${examType}${examMonth}${examYear.slice(-2)}`
    : "";

  // Roll part: DCBL + Exam Slug (10 characters, e.g. DCBL1R0327)
  const examRoll = examSlug ? `DCBL${examSlug}` : "";

  // 16-character alphanumeric SERN example: DCBL1R0327-10238 (No spaces)
  const exampleSERN = examRoll ? `${examRoll}-10238` : "";

  const selectedMonthName = MONTHS.find((m) => m.code === examMonth)?.name || "";
  const displayExamTitle =
    examName.trim() && validYear
      ? `${examName.trim()}, ${selectedMonthName}-${examYear}`
      : "";

  const expectedFileName = useMemo(() => {
    if (register.scope === "session") {
      if (!isValidSession(academicSession)) return "";
      return getExpectedFileName(registerType, academicSession.trim(), "");
    }
    if (!examSlug) return "";
    return getExpectedFileName(registerType, "", examSlug);
  }, [academicSession, examSlug, register.scope, registerType]);

  function clearInspection() {
    setInspection(null);
    setPageError("");
  }

  function changeRegister(value: RegisterType) {
    setRegisterType(value);
    setFile(null);
    setInspection(null);
    setPageError("");
  }

  async function inspectFile() {
    setInspection(null);
    setPageError("");

    if (!file) {
      setPageError("Please select a CSV file.");
      return;
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setPageError("Please select a file with a .csv extension.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setPageError("The file exceeds the 10 MB local inspection limit.");
      return;
    }

    if (register.scope === "session") {
      if (!isValidSession(academicSession)) {
        setPageError("Enter a valid academic session, for example 2026-27.");
        return;
      }
      if (
        (registerType === "selection" || registerType === "students") &&
        !/^\d{4}$/.test(admissionYear)
      ) {
        setPageError("Enter the four-digit year of admission, for example 2026.");
        return;
      }
    } else {
      if (!examName.trim()) {
        setPageError("Enter the official name of the examination.");
        return;
      }
      if (!validYear) {
        setPageError("Enter the four-digit year of examination, for example 2027.");
        return;
      }
    }

    setIsInspecting(true);

    try {
      const buffer = await file.arrayBuffer();
      const decoder = new TextDecoder("utf-8", { fatal: true });
      const text = decoder.decode(buffer).replace(/^\uFEFF/, "");
      const rows = parseCsv(text);

      if (rows.length === 0) {
        setPageError("The CSV file is empty.");
        return;
      }

      // Clean headers from hidden BOM, spaces and special characters
      const headers = rows[0].map((header) =>
        header.replace(/[\uFEFF\u200B\u00A0]/g, "").trim()
      );
      const dataRows = rows.slice(1);

      const errors: string[] = [];
      const warnings: string[] = [];

      if (headers.some((header) => header === "")) {
        errors.push("One or more column headers are blank.");
      }

      // Normalised lowercase header tokens for comparison (declared ONCE)
      const cleanLowerHeaders = headers.map((header) =>
        header.toLowerCase().replace(/[^a-z0-9_]/g, "")
      );

      if (new Set(cleanLowerHeaders).size !== cleanLowerHeaders.length) {
        errors.push("The file contains duplicate column headers.");
      }

      const missingHeaders = register.requiredHeaders.filter(
        (required) =>
          !cleanLowerHeaders.includes(
            required.toLowerCase().replace(/[^a-z0-9_]/g, "")
          )
      );

      if (missingHeaders.length > 0) {
        errors.push(
          `Missing proposed identifier column(s): ${missingHeaders.join(", ")}.`
        );
      }

      const unevenRows = dataRows.filter((row) => row.length !== headers.length).length;
      if (unevenRows > 0) {
        errors.push(
          `${unevenRows} data row(s) have a different number of fields from the header.`
        );
      }

      if (dataRows.length === 0) {
        warnings.push("The CSV contains headers but no data rows.");
      }

      if (
        expectedFileName &&
        file.name.toLowerCase() !== expectedFileName.toLowerCase()
      ) {
        warnings.push(
          `The selected file name differs from the suggested standard name: ${expectedFileName}`
        );
      }

      const regdIndex = cleanLowerHeaders.indexOf("regdno");
      const classRollIndex = cleanLowerHeaders.indexOf("classrollno");
      const enrolIndex = cleanLowerHeaders.indexOf("enrolno");

      let invalidArnCount = 0;
      let invalidCrnCount = 0;
      let invalidPenShapeCount = 0;

      for (const row of dataRows) {
        if (regdIndex >= 0) {
          const value = (row[regdIndex] || "").trim();
          if (!/^DAT\d{2}-(?!0000)\d{4}$/.test(value)) {
            invalidArnCount += 1;
          }
        }
        if (classRollIndex >= 0) {
          const value = (row[classRollIndex] || "").trim();
          if (!/^\d{5}$/.test(value)) {
            invalidCrnCount += 1;
          }
        }
        if (enrolIndex >= 0) {
          const value = (row[enrolIndex] || "").trim();
          if (value && !/^DEC\d{9}$/.test(value)) {
            invalidPenShapeCount += 1;
          }
        }
      }

      if (invalidArnCount > 0) {
        errors.push(
          `${invalidArnCount} row(s) have an invalid ARN. Format: DAT + 2-digit Year + "-" + 4-digit serial (e.g. DAT26-0526).`
        );
      }

      if (invalidCrnCount > 0) {
        errors.push(
          `${invalidCrnCount} row(s) have an invalid CRN. Format: 5-digit number (e.g. 10238).`
        );
      }

      if (invalidPenShapeCount > 0) {
        errors.push(
          `${invalidPenShapeCount} row(s) have an invalid PEN. Format: DEC + 6-digit session + last 3 digits of CRN (e.g. DEC202627238).`
        );
      }

      warnings.push(
        "Inspection checks CSV encoding, column structure, and identifier patterns. It does not replace administrative authorization."
      );

      setInspection({
        fileName: file.name,
        headers,
        rowCount: dataRows.length,
        warnings,
        errors,
      });
    } catch (error) {
      if (error instanceof TypeError && error.message.toLowerCase().includes("encoded")) {
        setPageError("The file is not valid UTF-8. Please re-save the CSV with UTF-8 encoding.");
      } else {
        setPageError(error instanceof Error ? error.message : "Unable to inspect CSV file.");
      }
    } finally {
      setIsInspecting(false);
    }
  }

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
              <Link href="/admin/file-manager" className="list-group-item list-group-item-action active py-2">
                <FontAwesomeIcon icon={faDatabase} className="me-2" /> File Manager
              </Link>
              <Link href="/admin/print-hub" className="list-group-item list-group-item-action py-2">
                <FontAwesomeIcon icon={faPrint} className="me-2 text-success" /> Print Hub
              </Link>
              <Link href="/" className="list-group-item list-group-item-action py-2">
                <FontAwesomeIcon icon={faArrowLeft} className="me-2 text-muted" /> Return to Home
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN CONTENT */}
      <main className="bg-light flex-grow-1 py-4">
        <div className="container-fluid px-lg-5">
          {/* Header Bar */}
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-body p-4 bg-white rounded-3">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div>
                  <span className="badge bg-primary mb-2">DCBL PORTAL ADMINISTRATION</span>
                  <h1 className="h4 fw-bold mb-1 text-dark">
                    File Manager &amp; Registry Verification Desk
                  </h1>
                  <p className="text-muted small mb-0">
                    Manage and validate official CSV registries for Admission (ARN, CRN, PEN) and Examination (16-digit SERN).
                  </p>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  <Link href="/admin/dashboard" className="btn btn-outline-secondary btn-sm fw-semibold">
                    <FontAwesomeIcon icon={faTachometerAlt} className="me-1" /> Admin Dashboard
                  </Link>
                  <Link href="/admin/print-hub" className="btn btn-danger btn-sm fw-semibold">
                    <FontAwesomeIcon icon={faPrint} className="me-1" /> Print Hub (11 Chances)
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Main Column */}
            <div className="col-xl-8">
              <div className="card shadow-sm border-0 mb-4">
                <div className="card-header bg-white py-3 border-bottom">
                  <h2 className="h6 fw-bold mb-0 text-primary">
                    1. Select Registry Type &amp; Set Examination Context
                  </h2>
                </div>

                <div className="card-body p-4">
                  <div className="mb-4">
                    <label htmlFor="registerType" className="form-label fw-bold small text-dark">
                      Select Registry Type
                    </label>
                    <select
                      id="registerType"
                      className="form-select fw-semibold"
                      value={registerType}
                      onChange={(e) => changeRegister(e.target.value as RegisterType)}
                    >
                      {REGISTER_KEYS.map((key) => (
                        <option key={key} value={key}>
                          {REGISTERS[key].label}
                        </option>
                      ))}
                    </select>
                    <div className="form-text small">{register.description}</div>
                  </div>

                  {register.scope === "session" ? (
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label htmlFor="academicSession" className="form-label fw-bold small text-dark">
                          Academic Session
                        </label>
                        <input
                          id="academicSession"
                          className="form-control"
                          placeholder="2026-27"
                          value={academicSession}
                          onChange={(e) => {
                            setAcademicSession(e.target.value);
                            clearInspection();
                          }}
                        />
                        <div className="form-text small">Format: YYYY-YY (e.g. 2026-27)</div>
                      </div>

                      {(registerType === "selection" || registerType === "students") && (
                        <div className="col-md-6">
                          <label htmlFor="admissionYear" className="form-label fw-bold small text-dark">
                            Year of Admission
                          </label>
                          <input
                            id="admissionYear"
                            className="form-control"
                            inputMode="numeric"
                            maxLength={4}
                            placeholder="2026"
                            value={admissionYear}
                            onChange={(e) => {
                              setAdmissionYear(e.target.value);
                              clearInspection();
                            }}
                          />
                          <div className="form-text small">Generates ARN: DAT{admissionYear.slice(-2)}-XXXX</div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="row g-3">
                      <div className="col-12">
                        <label htmlFor="examName" className="form-label fw-bold small text-dark">
                          Official Examination Name
                        </label>
                        <input
                          id="examName"
                          className="form-control"
                          placeholder="e.g. First Semester Regular Examination"
                          value={examName}
                          onChange={(e) => {
                            setExamName(e.target.value);
                            clearInspection();
                          }}
                        />
                        <div className="form-text small">
                          Enter approved examination title without month and year.
                        </div>
                      </div>

                      <div className="col-md-3">
                        <label htmlFor="semester" className="form-label fw-bold small text-dark">
                          Semester
                        </label>
                        <select
                          id="semester"
                          className="form-select"
                          value={semester}
                          onChange={(e) => {
                            setSemester(e.target.value as "1" | "2");
                            clearInspection();
                          }}
                        >
                          <option value="1">First (1)</option>
                          <option value="2">Second (2)</option>
                        </select>
                      </div>

                      <div className="col-md-3">
                        <label htmlFor="examType" className="form-label fw-bold small text-dark">
                          Category
                        </label>
                        <select
                          id="examType"
                          className="form-select"
                          value={examType}
                          onChange={(e) => {
                            setExamType(e.target.value as "R" | "A");
                            clearInspection();
                          }}
                        >
                          <option value="R">Regular (R)</option>
                          <option value="A">Arrears (A)</option>
                        </select>
                      </div>

                      <div className="col-md-3">
                        <label htmlFor="examMonth" className="form-label fw-bold small text-dark">
                          Month
                        </label>
                        <select
                          id="examMonth"
                          className="form-select"
                          value={examMonth}
                          onChange={(e) => {
                            setExamMonth(e.target.value);
                            clearInspection();
                          }}
                        >
                          {MONTHS.map((m) => (
                            <option key={m.code} value={m.code}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-md-3">
                        <label htmlFor="examYear" className="form-label fw-bold small text-dark">
                          Year
                        </label>
                        <input
                          id="examYear"
                          className="form-control"
                          inputMode="numeric"
                          maxLength={4}
                          placeholder="2027"
                          value={examYear}
                          onChange={(e) => {
                            setExamYear(e.target.value);
                            clearInspection();
                          }}
                        />
                      </div>

                      {examSlug && (
                        <div className="col-12 mt-3">
                          <div className="p-3 bg-light border rounded">
                            <div className="row g-2">
                              <div className="col-md-4">
                                <span className="text-muted small d-block">Exam Code:</span>
                                <strong className="font-monospace text-primary">{examSlug}</strong>
                              </div>
                              <div className="col-md-4">
                                <span className="text-muted small d-block">SERN Roll Part:</span>
                                <strong className="font-monospace text-danger">{examRoll}</strong>
                              </div>
                              <div className="col-md-4">
                                <span className="text-muted small d-block">16-Digit Full SERN:</span>
                                <strong className="font-monospace text-dark">{exampleSERN}</strong>
                              </div>
                            </div>
                            {displayExamTitle && (
                              <div className="mt-2 pt-2 border-top small">
                                <strong>Title in Document:</strong> &ldquo;{displayExamTitle}&rdquo;
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {expectedFileName && (
                    <div className="alert alert-info mt-4 mb-0 d-flex align-items-center gap-2">
                      <FontAwesomeIcon icon={faFileCsv} className="fs-4 text-info" />
                      <div>
                        <strong>Official Registry File Name:</strong>{" "}
                        <code className="text-dark fw-bold">{expectedFileName}</code>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Inspect CSV Box */}
              <div className="card shadow-sm border-0 mb-4">
                <div className="card-header bg-white py-3 border-bottom">
                  <h2 className="h6 fw-bold mb-0 text-success">
                    2. Choose CSV File &amp; Run Format Inspection
                  </h2>
                </div>

                <div className="card-body p-4">
                  <label htmlFor="csvFile" className="form-label fw-bold small text-dark">
                    Select CSV Register File
                  </label>
                  <input
                    key={registerType}
                    id="csvFile"
                    type="file"
                    className="form-control"
                    accept=".csv,text/csv"
                    onChange={(e) => {
                      setFile(e.target.files?.[0] || null);
                      clearInspection();
                    }}
                  />
                  <div className="form-text small">
                    Supports UTF-8 CSV with numeric strings (preserves leading zeroes).
                  </div>

                  <div className="d-flex flex-wrap gap-2 mt-3">
                    <button
                      type="button"
                      className="btn btn-primary fw-semibold"
                      disabled={isInspecting}
                      onClick={inspectFile}
                    >
                      {isInspecting ? "Inspecting File..." : "Inspect Selected CSV"}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-secondary fw-semibold"
                      onClick={() => downloadBlankTemplate(registerType)}
                    >
                      <FontAwesomeIcon icon={faDownload} className="me-1" /> Download Blank Template
                    </button>
                  </div>

                  {pageError && (
                    <div className="alert alert-danger mt-3 mb-0" role="alert">
                      <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                      {pageError}
                    </div>
                  )}

                  {inspection && (
                    <div className="mt-4" aria-live="polite">
                      <h3 className="h6 fw-bold text-dark border-bottom pb-2">Inspection Result</h3>

                      <table className="table table-sm table-bordered align-middle mb-3">
                        <tbody>
                          <tr>
                            <th scope="row" className="bg-light" style={{ width: "25%" }}>File Name</th>
                            <td><code>{inspection.fileName}</code></td>
                          </tr>
                          <tr>
                            <th scope="row" className="bg-light">Target Register</th>
                            <td>{register.label}</td>
                          </tr>
                          <tr>
                            <th scope="row" className="bg-light">Total Data Rows</th>
                            <td><strong className="text-primary">{inspection.rowCount}</strong> candidates</td>
                          </tr>
                          <tr>
                            <th scope="row" className="bg-light">Detected Columns</th>
                            <td><code className="text-break">{inspection.headers.join(", ")}</code></td>
                          </tr>
                        </tbody>
                      </table>

                      {inspection.errors.length > 0 ? (
                        <div className="alert alert-danger">
                          <strong>Format Issues Detected:</strong>
                          <ul className="mb-0 mt-2 small">
                            {inspection.errors.map((err, idx) => (
                              <li key={idx}>{err}</li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <div className="alert alert-success d-flex align-items-center gap-2">
                          <FontAwesomeIcon icon={faCheckCircle} className="fs-5" />
                          <div>Structure, UTF-8 encoding, and identifier patterns verified successfully.</div>
                        </div>
                      )}

                      {inspection.warnings.length > 0 && (
                        <div className="alert alert-warning mb-0">
                          <strong>Notice / Notes:</strong>
                          <ul className="mb-0 mt-1 small">
                            {inspection.warnings.map((warn, idx) => (
                              <li key={idx}>{warn}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Sidebar: Column Requirements & Reference Identifiers */}
            <div className="col-xl-4">
              <div className="card shadow-sm border-0 mb-4">
                <div className="card-header bg-white py-3 border-bottom">
                  <h2 className="h6 fw-bold mb-0 text-dark">Proposed CSV Columns</h2>
                </div>
                <div className="card-body">
                  <div className="small text-muted mb-2">
                    Standard column schema for <strong>{register.label}</strong>:
                  </div>
                  <div className="p-2 bg-light border rounded small font-monospace text-break mb-3">
                    {register.suggestedHeaders.join(", ")}
                  </div>
                  <div className="small">
                    <strong>Mandatory Columns:</strong>{" "}
                    <code className="text-danger">{register.requiredHeaders.join(", ")}</code>
                  </div>
                </div>
              </div>

              <div className="card-body p-0">
                <div className="card shadow-sm border-0 mb-4">
                  <div className="card-header bg-white py-3 border-bottom">
                    <h2 className="h6 fw-bold mb-0 text-dark">Identifier Format Reference</h2>
                  </div>
                  <div className="card-body small">
                    <div className="mb-3">
                      <strong>1. ARN (Admission Reg No):</strong>
                      <div className="font-monospace text-primary fw-bold">DAT26-0526</div>
                      <div className="text-muted small">10 chars: DAT + Year(26) + Serial(0526)</div>
                    </div>

                    <div className="mb-3">
                      <strong>2. CRN (Class Roll No):</strong>
                      <div className="font-monospace text-dark fw-bold">10238</div>
                      <div className="text-muted small">5-digit numerical: Batch(10) + Serial(238)</div>
                    </div>

                    <div className="mb-3">
                      <strong>3. PEN (Enrolment No):</strong>
                      <div className="font-monospace text-dark fw-bold">DEC202627238</div>
                      <div className="text-muted small">12 chars: DEC + Session(202627) + CRN(238)</div>
                    </div>

                    <div className="mb-0">
                      <strong>4. SERN (Exam Roll Number):</strong>
                      <div className="font-monospace text-danger fw-bold fs-6">DCBL1R0327-10238</div>
                      <div className="text-muted small">
                        16-character alphanumeric without space
                        <br />
                        Roll (10 chars): <code>DCBL1R0327</code>
                        <br />
                        Number (5 chars): <code>10238</code>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card shadow-sm border-0">
                  <div className="card-header bg-white py-3 border-bottom">
                    <h2 className="h6 fw-bold mb-0 text-dark">Official Image Assets</h2>
                  </div>
                  <div className="card-body small text-muted">
                    <FontAwesomeIcon icon={faInfoCircle} className="me-1 text-primary" />
                    Official seals, Controller of Examinations signature, and header banners are managed directly in the portal assets directory (<code>/public/</code>).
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