
/**src/app/admin/sem-exam-results/page.tsx*/"use client";

import { useState, useEffect, useCallback } from"react";
import { useRouter } from"next/navigation";
import Image from"next/image";
import Link from"next/link";
import { FontAwesomeIcon } from"@fortawesome/react-fontawesome";
import {
  faChevronLeft, faUpload, faTrash, faSync, faHeadset, faFileCsv, faCircleCheck, faTable, faCheckCircle, faBan
} from"@fortawesome/free-solid-svg-icons";
import { formatUniversalDate } from"@/lib/date-utils";
import { generateEnrollmentNumber, generateExamRollNumber } from"@/lib/enrollment-utils";

const CATEGORY_LABELS: Record<string, string> = {"1R":"First Semester REGULAR","1A":"First Semester ARREARS","2R":"Second Semester REGULAR","2A":"Second Semester ARREARS",
};

export default function AdminSemExamResultsPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState<"1R" |"1A" |"2R" |"2A">("1R");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);
  
  const [results, setResults] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, passed: 0, failed: 0 });

  // Clock State
  const [currentTime, setCurrentTime] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const timer = setInterval(() => {
      const now = new Date();
      const dateStr = formatUniversalDate(now.toISOString());
      const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toUpperCase();
      setCurrentTime(`${dateStr} | ${timeStr}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg: string, type:"success" |"error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const getToken = useCallback(() => {
    if (typeof window !=="undefined") return localStorage.getItem("dcbl_admin_token") ||"";
    return"";
  }, []);

  const fetchResults = useCallback(async () => {
    const token = getToken();
    if (!token) { router.push("/admin/login"); return; }
    try {
      const res = await fetch(`/api/admin/sem-exam-results?category=${category}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setResults(data.data || []);
        setStats(data.stats || { total: 0, passed: 0, failed: 0 });
      }
    } catch {
      showToast("Failed to fetch results","error");
    }
  }, [category, getToken, router]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const handleFileUpload = async () => {
    if (!file) {
      showToast("Please select a CSV file first.","error");
      return;
    }
    const token = getToken();
    if (!token) { router.push("/admin/login"); return; }
    
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", category);

      const res = await fetch("/api/admin/sem-exam-results", {
        method:"POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        showToast(data.message ||"Results uploaded successfully!","success");
        setFile(null);
        fetchResults();
      } else {
        showToast(data.error ||"Upload failed.","error");
      }
    } catch {
      showToast("An unexpected error occurred during upload.","error");
    } finally {
      setLoading(false);
    }
  };

  const handleClearCategory = async () => {
    if (!confirm(`Are you sure you want to permanently delete all published results for ${CATEGORY_LABELS[category]}?`)) {
      return;
    }
    const token = getToken();
    if (!token) { router.push("/admin/login"); return; }
    
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/sem-exam-results?category=${category}`, {
        method:"DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        showToast(`All records for ${CATEGORY_LABELS[category]} cleared.`,"success");
        fetchResults();
      } else {
        showToast(data.error ||"Failed to clear records.","error");
      }
    } catch {
      showToast("An unexpected error occurred.","error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100 bg-black text-light font-sans-serif">
      
      {/* 1. TOP BAR */}
      <div className="text-white small py-2 px-3 d-flex justify-content-center justify-content-md-between align-items-center flex-wrap gap-2 text-center shadow-sm" style={{ backgroundColor:"var(--dcbl-steel-blue)", zIndex: 1030 }}>
        <span>
          <small>
            <FontAwesomeIcon icon={faHeadset} className="me-2" />
            Help Desk: 70028 54548 (11 AM - 3 PM, Working Days)
          </small>
        </span>
        <span className="font-monospace" style={{ color:"#D9C7B4" }} aria-live="polite">
          {isMounted ? currentTime :"Loading clock..."}
        </span>
      </div>

      {/* 2. HEADER */}
      <header className="sticky-top border-bottom shadow-sm py-2" style={{ backgroundColor:"var(--dcbl-cream)", zIndex: 1020 }}>
        <div className="container d-flex justify-content-center align-items-center position-relative">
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

      {/* 3. MAIN INTERFACE AREA */}
      <div className="d-flex flex-grow-1 overflow-hidden">
        
        {/* Toast Notification */}
        {toast && (
          <div className={`position-fixed top-0 end-0 m-3 px-4 py-2 rounded-3 shadow text-white fw-semibold small ${toast.type ==="error" ?"bg-danger" :"bg-success"}`} style={{ zIndex: 9999 }}>
            {toast.msg}
          </div>
        )}

        <div className="d-flex flex-column flex-grow-1 overflow-auto bg-dark bg-opacity-25">
          {/* Inner Header with BACK Button */}
          <header className="sticky-top bg-dark bg-opacity-95 border-bottom border-secondary border-opacity-25 px-3 py-2 d-flex align-items-center justify-content-between" style={{ zIndex: 1010, backdropFilter:"blur(5px)" }}>
            <div className="d-flex align-items-center gap-3">
              <button 
                type="button" 
                onClick={() => router.push("/admin/dashboard")} 
                className="btn btn-sm btn-outline-light d-flex align-items-center gap-2 fw-semibold pulse-glow"
              >
                <FontAwesomeIcon icon={faChevronLeft} /> Back to Dashboard
              </button>
              <h1 className="h6 fw-bold text-white mb-0 d-none d-sm-d-block">
                <FontAwesomeIcon icon={faCircleCheck} className="text-success me-2" />
                Sem Exam Results
              </h1>
            </div>
            <button type="button" onClick={fetchResults} className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1">
              <FontAwesomeIcon icon={faSync} /> Refresh
            </button>
          </header>

          {/* PAGE CONTENT */}
          <main className="flex-grow-1 p-3 p-md-4">
            <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 1200 }}>
              
              {/* Top Summary Card */}
              <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 text-white shadow-sm">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-3">
                  <div className="col">
                    <h4 className="fw-bold mb-1">Upload Semester Exam Results</h4>
                    <p className="text-secondary small mb-0">Publish official Mark Foils directly to candidate dashboards.</p>
                  </div>
                  <div className="col bg-black bg-opacity-50 px-3 py-2 rounded-3 border border-secondary border-opacity-50">
                    <label className="form-label small text-secondary fw-semibold mb-1 d-block">Target Examination</label>
                    <select
                      className="form-select form-select-sm bg-dark text-white border-secondary fw-bold"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      style={{ minWidth:"250px" }}
                    >
                      {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Upload Action */}
                <div className="d-flex gap-2 flex-wrap bg-black bg-opacity-25 p-3 rounded-3 border border-secondary border-opacity-25 mt-2">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="form-control bg-dark text-white border-secondary border-opacity-50 flex-grow-1"
                    style={{ maxWidth:"400px" }}
                  />
                  <button
                    onClick={handleFileUpload}
                    disabled={loading || !file}
                    className="btn btn-success fw-bold px-4"
                  >
                    <FontAwesomeIcon icon={faUpload} className="me-1" /> {loading ?"Uploading..." :"Upload CSV"}
                  </button>
                </div>
              </div>

              <div className="row g-3">
                {/* Stats Widget */}
                <div className="col-lg-3">
                  <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-3 h-100 shadow-sm d-flex flex-column justify-content-between">
                    <div>
                      <h6 className="fw-bold text-white text-uppercase mb-3">
                        <FontAwesomeIcon icon={faTable} className="text-info me-2" /> Database
                      </h6>
                      <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom border-secondary border-opacity-25">
                        <span className="text-secondary small">Total Records</span>
                        <span className="badge bg-primary rounded-pill font-monospace fs-6">{stats.total}</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom border-secondary border-opacity-25">
                        <span className="text-secondary small">Total Passed</span>
                        <span className="badge bg-success rounded-pill font-monospace fs-6">{stats.passed}</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-secondary small">Total Failed</span>
                        <span className="badge bg-danger rounded-pill font-monospace fs-6">{stats.failed}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-top border-danger border-opacity-25">
                      <button
                        type="button"
                        onClick={handleClearCategory}
                        disabled={loading || stats.total === 0}
                        className="btn btn-outline-danger btn-sm w-100 fw-semibold"
                      >
                        <FontAwesomeIcon icon={faTrash} className="me-1" /> Clear Data
                      </button>
                    </div>
                  </div>
                </div>

                {/* CSV Instructions */}
                <div className="col-lg-9">
                  <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 h-100 shadow-sm">
                    <h6 className="fw-bold text-white mb-2">
                      <FontAwesomeIcon icon={faFileCsv} className="text-warning me-2" /> Required CSV Structure
                    </h6>
                    <p className="small text-secondary mb-3">
                      The CSV must contain the exact headers below. Unrecognized headers will be ignored. Order does not matter.
                    </p>
                    <div className="table-responsive bg-black rounded-3 border border-secondary border-opacity-25">
                      <table className="table table-dark table-hover table-sm mb-0">
                        <thead className="table-secondary text-dark text-uppercase" style={{ fontSize:"0.75rem" }}>
                          <tr>
                            <th className="px-3 py-2">Required Header Name</th>
                            <th className="px-3 py-2">Description</th>
                          </tr>
                        </thead>
                        <tbody className="small font-monospace">
                          <tr><td className="px-3 text-info fw-bold">classRollNumber</td><td className="px-3 text-secondary">Used as Primary Match</td></tr>
                          <tr><td className="px-3 text-warning">semExamRollNumber</td><td className="px-3 text-secondary">Use for Semester Examinations</td></tr>
                          <tr><td className="px-3">fullName</td><td className="px-3 text-secondary">Student Name</td></tr>
                          
                          <tr><td className="px-3">paper1A</td><td className="px-3 text-secondary">marks out of 20</td></tr>
                          <tr><td className="px-3">paper1T</td><td className="px-3 text-secondary">marks out of 80</td></tr>
                          <tr><td className="px-3 fw-bold text-light">paper1</td><td className="px-3 text-secondary">marks out of 100 (sum of paper1A & paper1T)</td></tr>
                          
                          <tr><td className="px-3">paper2A</td><td className="px-3 text-secondary">marks out of 20</td></tr>
                          <tr><td className="px-3">paper2T</td><td className="px-3 text-secondary">marks out of 80</td></tr>
                          <tr><td className="px-3 fw-bold text-light">paper2</td><td className="px-3 text-secondary">marks out of 100 (sum of paper2A & paper2T)</td></tr>
                          
                          <tr><td className="px-3">paper3A</td><td className="px-3 text-secondary">marks out of 25</td></tr>
                          <tr><td className="px-3">paper3P</td><td className="px-3 text-secondary">marks out of 75</td></tr>
                          <tr><td className="px-3 fw-bold text-light">paper3</td><td className="px-3 text-secondary">marks out of 100 (sum of paper 3A & paper3T)</td></tr>
                          
                          <tr><td className="px-3">paper4A</td><td className="px-3 text-secondary">marks out of 20</td></tr>
                          <tr><td className="px-3">paper4T</td><td className="px-3 text-secondary">marks out of 80</td></tr>
                          <tr><td className="px-3 fw-bold text-light">paper4</td><td className="px-3 text-secondary">marks out of 100 (sum of paper4A & paper4T)</td></tr>
                          
                          <tr><td className="px-3 text-success fw-bold">grandTotal</td><td className="px-3 text-secondary">Sum of Papers (sum of paper1, paper2, paper3 & paper4)</td></tr>
                          <tr><td className="px-3 text-danger fw-bold">result</td><td className="px-3 text-secondary">PASS / FAIL</td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="card bg-dark border-secondary border-opacity-50 rounded-4 overflow-hidden mt-2 shadow-sm">
                <div className="card-header bg-black bg-opacity-25 border-bottom border-secondary border-opacity-50 p-3">
                  <h6 className="fw-bold text-white mb-0 d-flex justify-content-between align-items-center">
                    <span>Published Results: {CATEGORY_LABELS[category]}</span>
                    <span className="badge bg-secondary">{results.length} Records</span>
                  </h6>
                </div>
                <div className="table-responsive" style={{ maxHeight:"600px" }}>
                  <table className="table table-dark table-hover align-middle mb-0 small table-bordered border-secondary border-opacity-25">
                    <thead className="table-secondary text-dark text-uppercase sticky-top" style={{ zIndex: 1, fontSize:"0.75rem" }}>
                      <tr>
                        <th className="px-2 py-2 text-center border-secondary">#</th>
                        <th className="px-2 py-2 border-secondary text-nowrap">Class Roll No.</th>
                        <th className="px-2 py-2 border-secondary text-nowrap">Exam Roll No.</th>
                        <th className="px-2 py-2 border-secondary text-nowrap">Enrollment No.</th>
                        <th className="px-3 py-2 border-secondary" style={{ minWidth:"180px" }}>Full Name</th>
                        <th className="px-2 py-2 text-center border-secondary">p1A</th>
                        <th className="px-2 py-2 text-center border-secondary">p1T</th>
                        <th className="px-2 py-2 text-center border-secondary fw-bold text-primary">p1</th>
                        <th className="px-2 py-2 text-center border-secondary">p2A</th>
                        <th className="px-2 py-2 text-center border-secondary">p2T</th>
                        <th className="px-2 py-2 text-center border-secondary fw-bold text-primary">p2</th>
                        <th className="px-2 py-2 text-center border-secondary">p3A</th>
                        <th className="px-2 py-2 text-center border-secondary">p3P</th>
                        <th className="px-2 py-2 text-center border-secondary fw-bold text-primary">p3</th>
                        <th className="px-2 py-2 text-center border-secondary">p4A</th>
                        <th className="px-2 py-2 text-center border-secondary">p4T</th>
                        <th className="px-2 py-2 text-center border-secondary fw-bold text-primary">p4</th>
                        <th className="px-2 py-2 text-center border-secondary fw-bold text-success text-nowrap">Grand Total</th>
                        <th className="px-3 py-2 text-center border-secondary">Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.length === 0 ? (
                        <tr>
                          <td colSpan={19} className="text-center text-secondary py-5">
                            No records found for the selected category.
                          </td>
                        </tr>
                      ) : (
                        results.map((r, idx) => (
                          <tr key={r.id}>
                            <td className="px-2 text-center text-secondary">{idx + 1}</td>
                            <td className="px-2 font-monospace fw-bold">{r.classRollNumber}</td>
                            <td className="px-2 font-monospace text-warning">{r.semExamRollNumber || generateExamRollNumber(r.classRollNumber, category)}</td>
                            <td className="px-2 font-monospace text-info">{generateEnrollmentNumber(r.classRollNumber)}</td>
                            <td className="px-3 text-white fw-semibold text-nowrap">{r.fullName}</td>
                            
                            <td className="px-2 text-center font-monospace text-secondary">{r.paper1A ??"-"}</td>
                            <td className="px-2 text-center font-monospace text-secondary">{r.paper1T ??"-"}</td>
                            <td className="px-2 text-center font-monospace fw-bold">{r.paper1 ??"-"}</td>
                            
                            <td className="px-2 text-center font-monospace text-secondary">{r.paper2A ??"-"}</td>
                            <td className="px-2 text-center font-monospace text-secondary">{r.paper2T ??"-"}</td>
                            <td className="px-2 text-center font-monospace fw-bold">{r.paper2 ??"-"}</td>
                            
                            <td className="px-2 text-center font-monospace text-secondary">{r.paper3A ??"-"}</td>
                            <td className="px-2 text-center font-monospace text-secondary">{r.paper3P ??"-"}</td>
                            <td className="px-2 text-center font-monospace fw-bold">{r.paper3 ??"-"}</td>
                            
                            <td className="px-2 text-center font-monospace text-secondary">{r.paper4A ??"-"}</td>
                            <td className="px-2 text-center font-monospace text-secondary">{r.paper4T ??"-"}</td>
                            <td className="px-2 text-center font-monospace fw-bold">{r.paper4 ??"-"}</td>
                            
                            <td className="px-2 text-center font-monospace text-success fw-bold fs-6">{r.grandTotal ?? r.total ??"-"}</td>
                            
                            <td className="px-3 text-center">
                              {r.result?.toUpperCase() ==="PASS" ? (
                                <span className="badge bg-success bg-opacity-25 text-success border border-success border-opacity-50">
                                  PASS
                                </span>
                              ) : (
                                <span className="badge bg-danger bg-opacity-25 text-danger border border-danger border-opacity-50">
                                  FAIL
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </main>
        </div>
      </div>

      {/* 4. FOOTER */}
      <footer className="text-white py-4 mt-auto" style={{ backgroundColor:"var(--dcbl-steel-blue)", zIndex: 1020 }}>
        <div className="container text-center small">
          <p className="text-white fw-bold mb-1">DCBL Online Portal &bull; Distance Education Centre</p>
          <p className="mb-1">Barak Upatyaka Banga Sahitya O Sanskriti Sammelan &bull; Banga Bhawan, Silchar - 788001</p>
          <p className="text-white-50 mb-0">&copy; {new Date().getFullYear()} All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}