"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faTimes,
  faFolderOpen,
  faFileUpload,
  faCheckCircle,
  faExclamationTriangle,
  faInfoCircle,
  faFileCsv,
  faArrowLeft,
  faPrint,
  faTachometerAlt,
  faEye,
  faSyncAlt,
  faTable,
  faCheck,
  faDatabase,
} from "@fortawesome/free-solid-svg-icons";

interface CsvSchemaDef {
  key: string;
  name: string;
  fileNamePattern: string;
  category: "Admission" | "Semester Exam" | "Certificates";
  requiredHeaders: string[];
  description: string;
}

const CSV_SCHEMAS: CsvSchemaDef[] = [
  {
    key: "selection-list",
    name: "1. Selection List",
    fileNamePattern: "selection-list-{session}.csv",
    category: "Admission",
    requiredHeaders: ["regdNo", "candidateName", "fatherName", "motherName", "category", "gender", "examCentre", "datMarks", "status"],
    description: "DAT Entrance test qualified candidates list for admission.",
  },
  {
    key: "students-list",
    name: "2. Admitted Students List",
    fileNamePattern: "students-list-{session}.csv",
    category: "Admission",
    requiredHeaders: ["classRollNo", "regdNo", "enrolNo", "candidateName", "fatherName", "motherName", "gender", "category", "mobile", "email", "address", "centreCode", "centreName"],
    description: "Complete master directory of enrolled candidates with CRN and PEN.",
  },
  {
    key: "sem-exam-applicants",
    name: "3. Semester Exam Applicants",
    fileNamePattern: "sem-exam-applicants-list-{examSlug}.csv",
    category: "Semester Exam",
    requiredHeaders: ["classRollNo", "enrolNo", "semExamRoll", "semExamNo", "candidateName", "fatherName", "papersApplied", "feePaid", "paymentRef", "applicantStatus"],
    description: "Candidates who submitted exam forms and fee payments.",
  },
  {
    key: "sem-exam-candidates",
    name: "4. Semester Exam Candidates",
    fileNamePattern: "sem-exam-candidates-list-{examSlug}.csv",
    category: "Semester Exam",
    requiredHeaders: ["classRollNo", "enrolNo", "semExamRoll", "semExamNo", "candidateName", "centreCode", "centreName", "papersAppearing", "admitIssued"],
    description: "Admit card issued roll sheet for exam centres.",
  },
  {
    key: "sem-exam-tabulation",
    name: "5. Tabulation Sheet (Marks)",
    fileNamePattern: "sem-exam-tabulation-sheet-{examSlug}.csv",
    category: "Semester Exam",
    requiredHeaders: ["classRollNo", "enrolNo", "semExamRoll", "semExamNo", "candidateName", "paper1IA", "paper1TE", "paper1Total", "paper2IA", "paper2TE", "paper2Total", "paper3IA", "paper3TE", "paper3Total", "paper4IA", "paper4TE", "paper4Total", "grandTotal", "resultStatus"],
    description: "Evaluated marks for PMS and tabulation register generation.",
  },
  {
    key: "mspc-eligible",
    name: "6. MSPC Eligible Candidates",
    fileNamePattern: "mspc-eligible-candidates-{session}.csv",
    category: "Certificates",
    requiredHeaders: ["classRollNo", "enrolNo", "candidateName", "sem1GrandTotal", "sem1Status", "sem2GrandTotal", "sem2Status", "finalTotal", "division", "eligibleStatus"],
    description: "Final semester passed candidates qualified for MSPC & Diploma certificates.",
  },
];

const AVAILABLE_SESSIONS = ["2026-27", "2025-26", "2024-25", "2023-24", "2022-23", "2021-22"];
const AVAILABLE_EXAM_SLUGS = [
  "1R0327", "2R0827", "1A0328", "2A0828", 
  "1A0329", "2A0829", "1A0330", "2A0830", 
  "1A0331", "2A0831", "1A0332"
];

export default function AdminFileManagerPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState("2026-27");
  const [selectedExamSlug, setSelectedExamSlug] = useState("1R0327");
  const [activeSchemaKey, setActiveSchemaKey] = useState("selection-list");

  // File verification states
  const [fileStatuses, setFileStatuses] = useState<Record<string, { status: "checking" | "found" | "missing" | "error"; rowCount?: number; missingCols?: string[] }>>({});
  const [previewData, setPreviewData] = useState<{ headers: string[]; rows: Record<string, string>[] } | null>(null);
  const [previewFileName, setPreviewFileName] = useState<string>("");
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Clean BOM and parse CSV
  const parseCsvText = (text: string) => {
    const cleanText = text.replace(/^\uFEFF/, "").replace(/\r/g, "");
    const lines = cleanText.split("\n").filter((l) => l.trim() !== "");
    if (lines.length === 0) return { headers: [], rows: [] };

    const rawHeaders = lines[0].split(",").map((h) => h.replace(/[\uFEFF\u200B\u00A0"]/g, "").trim());
    const rows = lines.slice(1).map((line) => {
      const values = line.split(",").map((v) => v.replace(/^"|"$/g, "").trim());
      const rowObj: Record<string, string> = {};
      rawHeaders.forEach((h, idx) => {
        rowObj[h] = values[idx] || "";
      });
      return rowObj;
    });

    return { headers: rawHeaders, rows };
  };

  const getResolvedFileName = (schema: CsvSchemaDef) => {
    return schema.fileNamePattern
      .replace("{session}", selectedSession)
      .replace("{examSlug}", selectedExamSlug);
  };

  // Check file presence
  const verifyAllFiles = async () => {
    const updatedStatus: Record<string, { status: "checking" | "found" | "missing" | "error"; rowCount?: number; missingCols?: string[] }> = {};

    for (const schema of CSV_SCHEMAS) {
      const resolvedName = getResolvedFileName(schema);
      const filePath = `/data/${resolvedName}`;
      try {
        const res = await fetch(filePath, { cache: "no-store" });
        if (res.ok) {
          const text = await res.text();
          const { headers, rows } = parseCsvText(text);
          const cleanLowerHeaders = headers.map((h) => h.toLowerCase());
          const missing = schema.requiredHeaders.filter(
            (req) => !cleanLowerHeaders.includes(req.toLowerCase())
          );

          if (missing.length === 0) {
            updatedStatus[schema.key] = { status: "found", rowCount: rows.length };
          } else {
            updatedStatus[schema.key] = { status: "error", rowCount: rows.length, missingCols: missing };
          }
        } else {
          updatedStatus[schema.key] = { status: "missing" };
        }
      } catch {
        updatedStatus[schema.key] = { status: "missing" };
      }
    }
    setFileStatuses(updatedStatus);
  };

  const loadPreview = async (schema: CsvSchemaDef) => {
    setActiveSchemaKey(schema.key);
    const resolvedName = getResolvedFileName(schema);
    setPreviewFileName(resolvedName);
    setLoadingPreview(true);

    try {
      const res = await fetch(`/data/${resolvedName}`, { cache: "no-store" });
      if (res.ok) {
        const text = await res.text();
        const parsed = parseCsvText(text);
        setPreviewData(parsed);
      } else {
        setPreviewData(null);
      }
    } catch {
      setPreviewData(null);
    } finally {
      setLoadingPreview(false);
    }
  };

  useEffect(() => {
    verifyAllFiles();
  }, [selectedSession, selectedExamSlug]);

  useEffect(() => {
    const currentSchema = CSV_SCHEMAS.find((s) => s.key === activeSchemaKey) || CSV_SCHEMAS[0];
    loadPreview(currentSchema);
  }, [activeSchemaKey, selectedSession, selectedExamSlug]);

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      {/* HEADER */}
      <header className="sticky-top border-bottom shadow-sm py-2" style={{ backgroundColor: "var(--dcbl-cream)", zIndex: 1020 }}>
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
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50" style={{ zIndex: 1050 }} onClick={() => setMobileMenuOpen(false)}>
          <div className="bg-white h-100 shadow p-4" style={{ width: "280px" }} onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center pb-3 border-bottom mb-3">
              <h6 className="fw-bold text-primary mb-0">Admin Menu</h6>
              <button className="btn btn-sm btn-outline-secondary" onClick={() => setMobileMenuOpen(false)}>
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

      {/* SUB-NAVBAR BREADCRUMB */}
      <div className="bg-white border-bottom py-2 shadow-sm">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex align-items-center gap-2">
            <Link href="/admin/dashboard" className="btn btn-sm btn-outline-secondary">
              <FontAwesomeIcon icon={faArrowLeft} className="me-1" /> Dashboard
            </Link>
            <span className="fw-bold text-dark fs-5 mb-0">
              <FontAwesomeIcon icon={faDatabase} className="text-primary me-2" />
              CSV Data & File Manager
            </span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <Link href="/admin/print-hub" className="btn btn-sm btn-outline-primary">
              <FontAwesomeIcon icon={faPrint} className="me-1" /> Document Print Hub
            </Link>
            <button onClick={verifyAllFiles} className="btn btn-sm btn-light border text-secondary" title="Re-scan Data Directory">
              <FontAwesomeIcon icon={faSyncAlt} className="me-1" /> Refresh Status
            </button>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="container my-4 flex-grow-1">
        {/* PARAMETERS SELECTION BAR */}
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body bg-light rounded p-3">
            <div className="row g-3 align-items-center">
              <div className="col-md-5">
                <label className="form-label fw-bold small text-muted mb-1">Target Academic Session:</label>
                <select
                  className="form-select form-select-sm fw-bold border-primary text-primary"
                  value={selectedSession}
                  onChange={(e) => setSelectedSession(e.target.value)}
                >

                  {AVAILABLE_SESSIONS.map((s) => (
                    <option key={s} value={s}>
                      Academic Session {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-5">
                <label className="form-label fw-bold small text-muted mb-1">Target Exam Slug:</label>
                <select
                  className="form-select form-select-sm fw-bold border-secondary text-dark"
                  value={selectedExamSlug}
                  onChange={(e) => setSelectedExamSlug(e.target.value)}
                >
                  {AVAILABLE_EXAM_SLUGS.map((slug) => (
                    <option key={slug} value={slug}>
                      Exam Slug: {slug}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-2 text-md-end mt-md-4">
                <span className="badge bg-secondary px-3 py-2">
                  <FontAwesomeIcon icon={faFolderOpen} className="me-1" /> /public/data/
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 6 CSV STATUS CARDS */}
        <div className="row g-3 mb-4">
          {CSV_SCHEMAS.map((schema) => {
            const statusInfo = fileStatuses[schema.key] || { status: "checking" };
            const resolvedName = getResolvedFileName(schema);
            const isSelected = activeSchemaKey === schema.key;

            return (
              <div key={schema.key} className="col-md-4">
                <div
                  className={`card h-100 shadow-sm border ${isSelected ? "border-primary ring-2" : "border-light"}`}
                  style={{ cursor: "pointer", transition: "all 0.15s ease-in-out" }}
                  onClick={() => loadPreview(schema)}
                >
                  <div className="card-body p-3 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <span className="badge bg-primary-subtle text-primary border border-primary-subtle fw-semibold">
                          {schema.category}
                        </span>
                        {statusInfo.status === "found" && (
                          <span className="badge bg-success-subtle text-success border border-success-subtle">
                            <FontAwesomeIcon icon={faCheckCircle} className="me-1" /> Ready ({statusInfo.rowCount} rows)
                          </span>
                        )}
                        {statusInfo.status === "error" && (
                          <span className="badge bg-warning-subtle text-warning-emphasis border border-warning">
                            <FontAwesomeIcon icon={faExclamationTriangle} className="me-1" /> Header Mismatch
                          </span>
                        )}
                        {statusInfo.status === "missing" && (
                          <span className="badge bg-danger-subtle text-danger border border-danger-subtle">
                            Not Found
                          </span>
                        )}
                        {statusInfo.status === "checking" && (
                          <span className="badge bg-light text-muted border">Checking...</span>
                        )}
                      </div>

                      <h6 className="card-title fw-bold text-dark mb-1">{schema.name}</h6>
                      <code className="text-secondary small d-block mb-2 font-monospace">{resolvedName}</code>
                      <p className="card-text text-muted small mb-0">{schema.description}</p>
                    </div>

                    <div className="mt-3 pt-2 border-top d-flex justify-content-between align-items-center">
                      <span className="small text-muted">
                        <FontAwesomeIcon icon={faTable} className="me-1" /> {schema.requiredHeaders.length} required cols
                      </span>
                      <button
                        className={`btn btn-sm ${isSelected ? "btn-primary" : "btn-outline-primary"}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          loadPreview(schema);
                        }}
                      >
                        <FontAwesomeIcon icon={faEye} className="me-1" /> {isSelected ? "Viewing" : "Preview"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* DATA PREVIEW TABLE */}
        <div className="card shadow-sm border-0">
          <div className="card-header bg-white py-3 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <h5 className="fw-bold text-dark mb-0">
                <FontAwesomeIcon icon={faFileCsv} className="text-success me-2" />
                Live Data Preview: <span className="text-primary font-monospace">{previewFileName}</span>
              </h5>
              <small className="text-muted">
                Displaying first parsed rows from the active public CSV repository.
              </small>
            </div>
            {previewData && (
              <span className="badge bg-info-subtle text-info-emphasis border border-info px-3 py-2">
                Total Records: <strong>{previewData.rows.length}</strong>
              </span>
            )}
          </div>

          <div className="card-body p-0">
            {loadingPreview ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-2 text-muted small">Loading CSV file data...</p>
              </div>
            ) : previewData && previewData.rows.length > 0 ? (
              <div className="table-responsive" style={{ maxHeight: "420px" }}>
                <table className="table table-bordered table-hover table-striped table-sm mb-0 align-middle small">
                  <thead className="table-dark sticky-top">
                    <tr>
                      <th className="text-center" style={{ width: "45px" }}>#</th>
                      {previewData.headers.map((h, i) => (
                        <th key={i} className="text-nowrap px-2">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.rows.slice(0, 50).map((row, rIdx) => (
                      <tr key={rIdx}>
                        <td className="text-center text-muted fw-bold">{rIdx + 1}</td>
                        {previewData.headers.map((h, cIdx) => (
                          <td key={cIdx} className="text-nowrap px-2">
                            {row[h] || <span className="text-muted fst-italic">—</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-5 text-muted">
                <FontAwesomeIcon icon={faInfoCircle} className="fs-2 text-secondary mb-2" />
                <p className="mb-0">
                  No CSV data found for <strong>{previewFileName}</strong> in <code>/public/data/</code>.
                </p>
                <small className="text-muted">
                  Ensure the file exists with UTF-8 encoding in your project data directory.
                </small>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* FOOTER */}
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
