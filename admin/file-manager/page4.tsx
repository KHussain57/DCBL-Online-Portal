
"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faTimes,
  faPrint,
  faFolderOpen,
  faTachometerAlt,
  faArrowLeft,
  faSearch,
  faFilter,
  faFileAlt,
  faUserCheck,
  faExternalLinkAlt,
  faCheckCircle,
  faIdCard,
  faReceipt,
  faGraduationCap,
  faCertificate,
  faSyncAlt,
  faUsers,
  faDatabase,
} from "@fortawesome/free-solid-svg-icons";
import {
  BATCH_TO_SESSION_MAP,
  getAcademicSession,
  getEnrolmentNo,
  generateSERN,
  getExamTitle,
} from "@/lib/dcblIdentifiers";

interface CandidateRecord {
  classRollNo: string;
  regdNo: string;
  enrolNo: string;
  semExamRoll: string;
  semExamNo: string;
  candidateName: string;
  fatherName: string;
  motherName?: string;
  gender?: string;
  category?: string;
  centreCode?: string;
  centreName?: string;
  mobile?: string;
  examCentre?: string;
}

const EXAM_CHANCES = [
  { chance: 1, name: "First Semester Regular Examination, March-2027", slug: "1R0327", sem: "1", type: "R", month: "03", year: "2027", rollPrefix: "DCBL1R0327" },
  { chance: 2, name: "Second Semester Regular Examination, August-2027", slug: "2R0827", sem: "2", type: "R", month: "08", year: "2027", rollPrefix: "DCBL2R0827" },
  { chance: 3, name: "First Semester Arrear Examination, March-2028", slug: "1A0328", sem: "1", type: "A", month: "03", year: "2028", rollPrefix: "DCBL1A0328" },
  { chance: 4, name: "Second Semester Arrear Examination, August-2028", slug: "2A0828", sem: "2", type: "A", month: "08", year: "2028", rollPrefix: "DCBL2A0828" },
  { chance: 5, name: "First Semester Arrear Examination, March-2029", slug: "1A0329", sem: "1", type: "A", month: "03", year: "2029", rollPrefix: "DCBL1A0329" },
  { chance: 6, name: "Second Semester Arrear Examination, August-2029", slug: "2A0829", sem: "2", type: "A", month: "08", year: "2029", rollPrefix: "DCBL2A0829" },
  { chance: 7, name: "First Semester Arrear Examination, March-2030", slug: "1A0330", sem: "1", type: "A", month: "03", year: "2030", rollPrefix: "DCBL1A0330" },
  { chance: 8, name: "Second Semester Arrear Examination, August-2030", slug: "2A0830", sem: "2", type: "A", month: "08", year: "2030", rollPrefix: "DCBL2A0830" },
  { chance: 9, name: "First Semester Arrear Examination, March-2031", slug: "1A0331", sem: "1", type: "A", month: "03", year: "2031", rollPrefix: "DCBL1A0331" },
  { chance: 10, name: "Second Semester Arrear Examination, August-2031", slug: "2A0831", sem: "2", type: "A", month: "08", year: "2031", rollPrefix: "DCBL2A0831" },
  { chance: 11, name: "First Semester Arrear Examination, March-2032", slug: "1A0332", sem: "1", type: "A", month: "03", year: "2032", rollPrefix: "DCBL1A0332" },
];

function PrintHubContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(searchParams.get("session") || "2026-27");
  const [selectedChanceIdx, setSelectedChanceIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [candidates, setCandidates] = useState<CandidateRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCrn, setSelectedCrn] = useState<string>("");

  const activeChance = EXAM_CHANCES[selectedChanceIdx] || EXAM_CHANCES[0];

  // Fetch candidates for selected session
  useEffect(() => {
    async function loadCandidates() {
      setLoading(true);
      try {
        const res = await fetch(`/data/students-list-${selectedSession}.csv`, { cache: "no-store" });
        if (res.ok) {
          const text = await res.text();
          const cleanText = text.replace(/^\uFEFF/, "").replace(/\r/g, "");
          const lines = cleanText.split("\n").filter((l) => l.trim() !== "");
          if (lines.length > 1) {
            const headers = lines[0].split(",").map((h) => h.replace(/[\uFEFF\u200B\u00A0"]/g, "").trim().toLowerCase());
            const parsed = lines.slice(1).map((line) => {
              const values = line.split(",").map((v) => v.replace(/^"|"$/g, "").trim());
              const getVal = (name: string) => {
                const idx = headers.indexOf(name.toLowerCase());
                return idx !== -1 ? values[idx] || "" : "";
              };
              const crn = getVal("classrollno") || getVal("crn");
              const regd = getVal("regdno") || getVal("arn") || `DAT26-${crn.slice(-4)}`;
              const enrol = getVal("enrolno") || getVal("pen") || getEnrolmentNo(crn);
              const rollPart = activeChance.rollPrefix;
              const noPart = crn;

              return {
                classRollNo: crn,
                regdNo: regd,
                enrolNo: enrol,
                semExamRoll: rollPart,
                semExamNo: noPart,
                candidateName: getVal("candidatename") || getVal("name"),
                fatherName: getVal("fathername"),
                motherName: getVal("mothername"),
                gender: getVal("gender"),
                category: getVal("category"),
                centreCode: getVal("centrecode") || "01",
                centreName: getVal("centrename") || "Silchar Study Centre",
                mobile: getVal("mobile"),
              };
            }).filter((c) => c.classRollNo);

            setCandidates(parsed);
            if (parsed.length > 0 && !selectedCrn) {
              setSelectedCrn(parsed[0].classRollNo);
            }
          } else {
            setCandidates([]);
          }
        } else {
          setCandidates([]);
        }
      } catch {
        setCandidates([]);
      } finally {
        setLoading(false);
      }
    }

    loadCandidates();
  }, [selectedSession, activeChance]);

  // Filter candidates
  const filteredCandidates = useMemo(() => {
    if (!searchQuery.trim()) return candidates;
    const q = searchQuery.toLowerCase();
    return candidates.filter(
      (c) =>
        c.classRollNo.toLowerCase().includes(q) ||
        c.candidateName.toLowerCase().includes(q) ||
        c.regdNo.toLowerCase().includes(q) ||
        c.enrolNo.toLowerCase().includes(q)
    );
  }, [candidates, searchQuery]);

  const activeCandidate = useMemo(() => {
    return candidates.find((c) => c.classRollNo === selectedCrn) || candidates[0] || null;
  }, [candidates, selectedCrn]);

  // Construct Document URL with full parameters
  const buildDocUrl = (baseUrl: string, cand: CandidateRecord | null) => {
    if (!cand) return baseUrl;
    const params = new URLSearchParams({
      crn: cand.classRollNo,
      classRollNo: cand.classRollNo,
      regdNo: cand.regdNo,
      arn: cand.regdNo,
      enrolNo: cand.enrolNo,
      pen: cand.enrolNo,
      semExamRoll: activeChance.rollPrefix,
      semExamNo: cand.classRollNo,
      candidateName: cand.candidateName,
      fatherName: cand.fatherName,
      motherName: cand.motherName || "",
      gender: cand.gender || "",
      category: cand.category || "",
      centreCode: cand.centreCode || "01",
      centreName: cand.centreName || "Silchar Study Centre",
      examSlug: activeChance.slug,
      session: selectedSession,
      sem: activeChance.sem,
      examType: activeChance.type,
      examMonth: activeChance.month,
      examYear: activeChance.year,
      semExamName: activeChance.name,
    });
    return `${baseUrl}?${params.toString()}`;
  };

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

      {/* SUB-NAVBAR BREADCRUMB */}
      <div className="bg-white border-bottom py-2 shadow-sm">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex align-items-center gap-2">
            <Link href="/admin/dashboard" className="btn btn-sm btn-outline-secondary">
              <FontAwesomeIcon icon={faArrowLeft} className="me-1" /> Dashboard
            </Link>
            <span className="fw-bold text-dark fs-5 mb-0">
              <FontAwesomeIcon icon={faPrint} className="text-primary me-2" />
              Central Candidate Document Print Hub
            </span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <Link href="/admin/file-manager" className="btn btn-sm btn-outline-secondary">
              <FontAwesomeIcon icon={faFolderOpen} className="me-1" /> File Manager
            </Link>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="container my-4 flex-grow-1">
        {/* TOP CONTROLS: SESSION & 11 CHANCES */}
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body bg-light rounded p-3">
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label fw-bold small text-muted mb-1">Academic Session:</label>
                <select
                  className="form-select form-select-sm fw-bold border-primary text-primary"
                  value={selectedSession}
                  onChange={(e) => setSelectedSession(e.target.value)}
                >
                  {Object.values(BATCH_TO_SESSION_MAP).map((sess) => (
                    <option key={sess} value={sess}>
                      Session {sess}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-8">
                <label className="form-label fw-bold small text-muted mb-1">Examination Chance (1st to 11th):</label>
                <select
                  className="form-select form-select-sm fw-bold border-success text-success"
                  value={selectedChanceIdx}
                  onChange={(e) => setSelectedChanceIdx(Number(e.target.value))}
                >
                  {EXAM_CHANCES.map((c, idx) => (
                    <option key={c.slug} value={idx}>
                      Chance #{c.chance}: {c.name} ({c.slug})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* ACTIVE SELECTION SUMMARY BANNER */}
        {activeCandidate && (
          <div className="alert alert-primary border-primary d-flex flex-wrap justify-content-between align-items-center py-2 px-3 mb-4 shadow-sm">
            <div>
              <span className="badge bg-primary me-2">Selected Candidate</span>
              <strong className="fs-6 me-3">{activeCandidate.candidateName}</strong>
              <span className="me-3">CRN: <strong>{activeCandidate.classRollNo}</strong></span>
              <span className="me-3">ARN: <strong>{activeCandidate.regdNo}</strong></span>
              <span className="me-3">PEN: <strong>{activeCandidate.enrolNo}</strong></span>
              <span>SERN: <strong className="font-monospace text-danger">{activeChance.rollPrefix}-{activeCandidate.classRollNo}</strong></span>
            </div>
            <div className="text-muted small">
              Session: <strong>{selectedSession}</strong> | Exam: <strong>{activeChance.slug}</strong>
            </div>
          </div>
        )}

        <div className="row g-4">
          {/* LEFT COLUMN: CANDIDATE SELECTOR TABLE */}
          <div className="col-lg-5">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
                <h6 className="fw-bold text-dark mb-0">
                  <FontAwesomeIcon icon={faUsers} className="text-primary me-2" />
                  Candidate Directory ({filteredCandidates.length})
                </h6>
                <div className="input-group input-group-sm" style={{ width: "160px" }}>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search name/roll..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <span className="input-group-text bg-light text-muted">
                    <FontAwesomeIcon icon={faSearch} />
                  </span>
                </div>
              </div>
              <div className="card-body p-0">
                {loading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
                    <p className="mt-2 text-muted small">Loading candidates...</p>
                  </div>
                ) : filteredCandidates.length > 0 ? (
                  <div className="table-responsive" style={{ maxHeight: "560px" }}>
                    <table className="table table-hover table-sm mb-0 align-middle small">
                      <thead className="table-light sticky-top">
                        <tr>
                          <th>CRN</th>
                          <th>Candidate Name</th>
                          <th>PEN</th>
                          <th className="text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCandidates.map((cand) => {
                          const isCurrent = cand.classRollNo === selectedCrn;
                          return (
                            <tr
                              key={cand.classRollNo}
                              className={isCurrent ? "table-primary fw-bold" : ""}
                              style={{ cursor: "pointer" }}
                              onClick={() => setSelectedCrn(cand.classRollNo)}
                            >
                              <td className="font-monospace text-primary">{cand.classRollNo}</td>
                              <td>{cand.candidateName}</td>
                              <td className="font-monospace text-muted small">{cand.enrolNo}</td>
                              <td className="text-center">
                                <button
                                  className={`btn btn-xs ${isCurrent ? "btn-primary" : "btn-outline-secondary"} py-0 px-2`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedCrn(cand.classRollNo);
                                  }}
                                >
                                  {isCurrent ? "Active" : "Select"}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-5 text-muted small">
                    No candidates found for session {selectedSession}.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: 8 CORE PRINTABLE DOCUMENT DISPATCH TILES */}
          <div className="col-lg-7">
            <div className="card shadow-sm border-0">
              <div className="card-header bg-white py-3 border-bottom">
                <h6 className="fw-bold text-dark mb-0">
                  <FontAwesomeIcon icon={faPrint} className="text-success me-2" />
                  Official Printable Documents (8 Verified Templates)
                </h6>
                <small className="text-muted">
                  Clicking any document will open the print-ready single-page layout populated with candidate data.
                </small>
              </div>
              <div className="card-body p-3">
                <div className="row g-3">
                  {/* Doc 1: Admission Slip */}
                  <div className="col-md-6">
                    <div className="card h-100 border shadow-sm">
                      <div className="card-body p-3 d-flex flex-column justify-content-between">
                        <div>
                          <span className="badge bg-info-subtle text-info-emphasis border border-info mb-2">
                            Admission
                          </span>
                          <h6 className="fw-bold mb-1">1. Admission Slip</h6>
                          <p className="text-muted small mb-2">Official fee receipt and admission confirmation record.</p>
                        </div>
                        <a
                          href={buildDocUrl("/candidate/documents/admission-slip", activeCandidate)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-primary w-100 text-start d-flex justify-content-between align-items-center"
                        >
                          <span><FontAwesomeIcon icon={faReceipt} className="me-2" />Open Admission Slip</span>
                          <FontAwesomeIcon icon={faExternalLinkAlt} />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Doc 2: DAT Admit Card */}
                  <div className="col-md-6">
                    <div className="card h-100 border shadow-sm">
                      <div className="card-body p-3 d-flex flex-column justify-content-between">
                        <div>
                          <span className="badge bg-warning-subtle text-warning-emphasis border border-warning mb-2">
                            Entrance Exam
                          </span>
                          <h6 className="fw-bold mb-1">2. DAT Admit Card</h6>
                          <p className="text-muted small mb-2">Diploma Admission Test hall ticket with ARN.</p>
                        </div>
                        <a
                          href={buildDocUrl("/candidate/documents/dat-admit-card", activeCandidate)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-warning w-100 text-dark text-start d-flex justify-content-between align-items-center"
                        >
                          <span><FontAwesomeIcon icon={faIdCard} className="me-2" />Open DAT Admit Card</span>
                          <FontAwesomeIcon icon={faExternalLinkAlt} />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Doc 3: Semester Admit Card */}
                  <div className="col-md-6">
                    <div className="card h-100 border shadow-sm">
                      <div className="card-body p-3 d-flex flex-column justify-content-between">
                        <div>
                          <span className="badge bg-primary-subtle text-primary border border-primary mb-2">
                            Semester Exam
                          </span>
                          <h6 className="fw-bold mb-1">3. Semester Admit Card</h6>
                          <p className="text-muted small mb-2">Hall ticket with SERN ({activeChance.rollPrefix}-{activeCandidate?.classRollNo || "XXXXX"}).</p>
                        </div>
                        <a
                          href={buildDocUrl("/candidate/documents/sem-admit-card", activeCandidate)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-primary w-100 text-start d-flex justify-content-between align-items-center"
                        >
                          <span><FontAwesomeIcon icon={faIdCard} className="me-2" />Open Semester Admit Card</span>
                          <FontAwesomeIcon icon={faExternalLinkAlt} />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Doc 4: Sem Exam Fee Receipt */}
                  <div className="col-md-6">
                    <div className="card h-100 border shadow-sm">
                      <div className="card-body p-3 d-flex flex-column justify-content-between">
                        <div>
                          <span className="badge bg-success-subtle text-success border border-success mb-2">
                            Finance & Accounts
                          </span>
                          <h6 className="fw-bold mb-1">4. Exam Fee Receipt</h6>
                          <p className="text-muted small mb-2">Candidate semester exam payment verification receipt.</p>
                        </div>
                        <a
                          href={buildDocUrl("/candidate/documents/sem-exam-fee-receipt", activeCandidate)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-success w-100 text-start d-flex justify-content-between align-items-center"
                        >
                          <span><FontAwesomeIcon icon={faReceipt} className="me-2" />Open Exam Fee Receipt</span>
                          <FontAwesomeIcon icon={faExternalLinkAlt} />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Doc 5: Sem Mark Sheet (PMS) */}
                  <div className="col-md-6">
                    <div className="card h-100 border shadow-sm">
                      <div className="card-body p-3 d-flex flex-column justify-content-between">
                        <div>
                          <span className="badge bg-danger-subtle text-danger border border-danger mb-2">
                            Marks & Results
                          </span>
                          <h6 className="fw-bold mb-1">5. Provisional Mark Sheet (PMS)</h6>
                          <p className="text-muted small mb-2">Semester examination marks evaluation card.</p>
                        </div>
                        <a
                          href={buildDocUrl("/candidate/documents/sem-mark-sheets", activeCandidate)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-danger w-100 text-start d-flex justify-content-between align-items-center"
                        >
                          <span><FontAwesomeIcon icon={faFileAlt} className="me-2" />Open Provisional PMS</span>
                          <FontAwesomeIcon icon={faExternalLinkAlt} />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Doc 6: Re-checked PMS */}
                  <div className="col-md-6">
                    <div className="card h-100 border shadow-sm">
                      <div className="card-body p-3 d-flex flex-column justify-content-between">
                        <div>
                          <span className="badge bg-secondary-subtle text-secondary-emphasis border border-secondary mb-2">
                            Re-Evaluation
                          </span>
                          <h6 className="fw-bold mb-1">6. Re-checked PMS</h6>
                          <p className="text-muted small mb-2">Revised mark sheet following answer script scrutiny.</p>
                        </div>
                        <a
                          href={buildDocUrl("/candidate/documents/sem-recheck-pms", activeCandidate)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-secondary w-100 text-start d-flex justify-content-between align-items-center"
                        >
                          <span><FontAwesomeIcon icon={faSyncAlt} className="me-2" />Open Re-checked PMS</span>
                          <FontAwesomeIcon icon={faExternalLinkAlt} />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Doc 7: MSPC Application Form */}
                  <div className="col-md-6">
                    <div className="card h-100 border shadow-sm">
                      <div className="card-body p-3 d-flex flex-column justify-content-between">
                        <div>
                          <span className="badge bg-dark-subtle text-dark border border-dark mb-2">
                            Certificates
                          </span>
                          <h6 className="fw-bold mb-1">7. MSPC Application Form</h6>
                          <p className="text-muted small mb-2">Mark Sheet-cum-Provisional Certificate application form.</p>
                        </div>
                        <a
                          href={buildDocUrl("/candidate/documents/mspc-application-form", activeCandidate)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-dark w-100 text-start d-flex justify-content-between align-items-center"
                        >
                          <span><FontAwesomeIcon icon={faGraduationCap} className="me-2" />Open MSPC Application</span>
                          <FontAwesomeIcon icon={faExternalLinkAlt} />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Doc 8: Diploma Application Form */}
                  <div className="col-md-6">
                    <div className="card h-100 border shadow-sm">
                      <div className="card-body p-3 d-flex flex-column justify-content-between">
                        <div>
                          <span className="badge bg-primary-subtle text-primary border border-primary mb-2">
                            Convocation
                          </span>
                          <h6 className="fw-bold mb-1">8. Diploma Application Form</h6>
                          <p className="text-muted small mb-2">Final formal Diploma award application document.</p>
                        </div>
                        <a
                          href={buildDocUrl("/candidate/documents/diploma-application-form", activeCandidate)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-primary w-100 text-start d-flex justify-content-between align-items-center"
                        >
                          <span><FontAwesomeIcon icon={faCertificate} className="me-2" />Open Diploma Application</span>
                          <FontAwesomeIcon icon={faExternalLinkAlt} />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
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

export default function AdminPrintHubPage() {
  return (
    <Suspense fallback={<div className="p-4 text-center">Loading DCBL Print Hub...</div>}>
      <PrintHubContent />
    </Suspense>
  );
}
