"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUserCheck,
  faKey,
  faFileAlt,
  faGraduationCap,
  faPrint,
  faIdCard,
  faFileDownload,
  faInfoCircle,
  faCheckCircle,
  faDownload,
  faHeadset,
  faSignOutAlt,
  faUniversity,
  faSync,
  faEye,
  faEyeSlash,
  faBookOpen,
  faPoll,
  faSearch,
  faAward,
  faArrowRight
} from "@fortawesome/free-solid-svg-icons";
import CandidateRescrutinyPanel from "@/components/candidate-rescrutiny-panel";

function parseBengaliStrict(raw: any): string {
  if (raw === undefined || raw === null) return "NO";
  const s = String(raw).replace(/["']/g, "").trim().toUpperCase();
  if (s === "YES" || s === "Y" || s === "TRUE" || s === "1") {
    return "YES";
  }
  return "NO";
}

export default function CandidateDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [dat25Candidate, setDat25Candidate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");

  // Clock
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");

  // Password Change State
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaNum1, setCaptchaNum1] = useState(7);
  const [captchaNum2, setCaptchaNum2] = useState(4);
  const [pwdMsg, setPwdMsg] = useState<{ type: "success" | "danger" | ""; text: string }>({ type: "", text: "" });
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString("en-US", { hour12: true, hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      setCurrentDate(now.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const refreshCaptcha = () => {
    setCaptchaNum1(Math.floor(Math.random() * 8) + 2);
    setCaptchaNum2(Math.floor(Math.random() * 8) + 1);
    setCaptchaInput("");
  };

  useEffect(() => {
    refreshCaptcha();
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("dcbl_user");
    if (!storedUser) {
      router.replace("/candidate/login");
      return;
    }
    try {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      loadCandidateData(parsed.mobile || parsed.phone || parsed.arn);
    } catch {
      router.replace("/candidate/login");
    }
  }, [router]);

  const loadCandidateData = async (identifier: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/candidate/profile?mobile=${encodeURIComponent(identifier)}`);
      if (res.ok) {
        const data = await res.json();
        const p = data.profile || data.registration || null;
        setProfile(p);
        setDat25Candidate(data.dat25Candidate || null);

        // Synchronize and update local session storage with server truth
        if (p) {
          const updatedUser = {
            ...user,
            ...p,
            bengali: parseBengaliStrict(p.bengali)
          };
          setUser(updatedUser);
          localStorage.setItem("dcbl_user", JSON.stringify(updatedUser));
        }
      } else {
        const fallbackRes = await fetch(`/api/registrations?phone=${encodeURIComponent(identifier)}`);
        if (fallbackRes.ok) {
          const fallbackData = await fallbackRes.json();
          const rec = Array.isArray(fallbackData) ? fallbackData[0] : fallbackData.record;
          setProfile(rec || null);
        }
      }
    } catch (err) {
      console.error("Failed to load candidate profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("dcbl_user");
    document.cookie = "dcbl_candidate_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
    router.replace("/candidate/login");
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg({ type: "", text: "" });

    if (parseInt(captchaInput.trim(), 10) !== captchaNum1 + captchaNum2) {
      setPwdMsg({ type: "danger", text: "Security math captcha answer is incorrect." });
      refreshCaptcha();
      return;
    }

    if (newPassword.length < 8) {
      setPwdMsg({ type: "danger", text: "New password must be at least 8 characters long." });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdMsg({ type: "danger", text: "New password and Confirm password do not match." });
      return;
    }

    setPwdLoading(true);
    try {
      const res = await fetch("/api/candidate/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mobile: user?.mobile,
          oldPassword,
          newPassword
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPwdMsg({ type: "success", text: "Password changed successfully! Please use your new password for future logins." });
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        refreshCaptcha();
      } else {
        setPwdMsg({ type: "danger", text: data.error || "Failed to change password. Please check your current password." });
        refreshCaptcha();
      }
    } catch {
      setPwdMsg({ type: "danger", text: "Network error occurred while changing password." });
      refreshCaptcha();
    } finally {
      setPwdLoading(false);
    }
  };

  const getCandidateName = () => profile?.candidateName || profile?.name || dat25Candidate?.name || user?.name || "Candidate";
  const getArn = () => profile?.arn || dat25Candidate?.arn || user?.arn || "DAT25-PENDING";
  const getMobile = () => profile?.phone || profile?.mobile || dat25Candidate?.mobile || user?.mobile || "—";
  const getEmail = () => profile?.email || dat25Candidate?.email || user?.email || "—";
  const getDob = () => profile?.dob || dat25Candidate?.dob || user?.dob || "—";
  const getFather = () => profile?.fatherName || profile?.father || dat25Candidate?.father || user?.father || "—";
  const getMother = () => profile?.motherName || profile?.mother || dat25Candidate?.mother || user?.mother || "—";
  const getHslc = () => profile?.hslcPassingYear || profile?.hslc || dat25Candidate?.hslc || user?.hslc || "—";

  // Strict Bengali value resolution
  const getBengali = () => {
    const raw = profile?.bengali ?? dat25Candidate?.bengali ?? user?.bengali;
    if (raw !== undefined && raw !== null) {
      return parseBengaliStrict(raw);
    }
    if (profile?.studiedBengaliInClass10 !== undefined) {
      return profile.studiedBengaliInClass10 ? "YES" : "NO";
    }
    if (dat25Candidate?.studiedBengaliInClass10 !== undefined) {
      return dat25Candidate.studiedBengaliInClass10 ? "YES" : "NO";
    }
    if (user?.studiedBengaliInClass10 !== undefined) {
      return user.studiedBengaliInClass10 ? "YES" : "NO";
    }
    return "NO";
  };

  const getDistrict = () => profile?.district || dat25Candidate?.district || user?.district || "—";
  const getState = () => profile?.state || dat25Candidate?.state || user?.state || "Assam";
  const getCentre = () => profile?.examCentre || profile?.centre || dat25Candidate?.centre || user?.centre || "Silchar";
  const getVenue = () => profile?.venue || dat25Candidate?.venue || user?.venue || "Banga Bhawan, Club Road, Silchar - 788001";

  const bengaliStatus = getBengali();

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: "#f4f6f9" }}>
      {/* Top Bar */}
      <div
        className="text-white py-1 px-3 d-flex flex-wrap justify-content-between align-items-center"
        style={{ backgroundColor: "var(--dcbl-steel-blue, #224263)", fontSize: "0.85rem", zIndex: 1030 }}
      >
        <div className="d-flex align-items-center gap-2">
          <FontAwesomeIcon icon={faHeadset} style={{ color: "#D9C7B4" }} />
          <span>Help Desk: <strong>70028 54548</strong> (11 AM - 3 PM, Working Days)</span>
        </div>
        <div className="d-flex align-items-center gap-3">
          <span>{currentDate}</span>
          <span className="font-monospace" style={{ color: "#D9C7B4" }}>{currentTime}</span>
        </div>
      </div>

      {/* Main Header */}
      <header
        className="sticky-top border-bottom py-2 px-3 shadow-sm"
        style={{ backgroundColor: "var(--dcbl-cream, #fbfbf7)", zIndex: 1020 }}
      >
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-3">
            <Image
              src="/brand-name-dcbl-portal.png"
              alt="DCBL Portal Logo"
              width={260}
              height={50}
              priority
              style={{ objectFit: "contain", height: "auto" }}
            />
          </div>

          <div className="d-flex align-items-center gap-3">
            <div className="text-end d-none d-md-block">
              <div className="fw-bold text-dark" style={{ fontSize: "0.95rem" }}>
                {getCandidateName()}
              </div>
              <div className="text-muted small">
                ARN: <span className="font-monospace fw-semibold text-primary">{getArn()}</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="btn btn-outline-danger btn-sm d-flex align-items-center gap-2"
              title="Logout from Candidate Portal"
            >
              <FontAwesomeIcon icon={faSignOutAlt} />
              <span className="d-none d-sm-inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard Sub-Header */}
      <div className="bg-primary bg-opacity-10 border-bottom py-2 px-3">
        <div className="container-fluid d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex align-items-center gap-2 text-primary">
            <FontAwesomeIcon icon={faInfoCircle} />
            <span className="small fw-semibold">
              Diploma in Bengali Language (DCBL) — Academic Session: 2025–2026 (9th Batch)
            </span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-success">
              <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
              Offline Registration Confirmed
            </span>
            <span className="badge bg-dark">DAT-25</span>
          </div>
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div className="container-fluid my-4 flex-grow-1">
        <div className="row g-4">
          {/* Sidebar Navigation */}
          <div className="col-12 col-lg-3">
            <div className="card shadow-sm border-0 mb-3 sticky-top" style={{ top: "85px", zIndex: 10 }}>
              <div className="card-header bg-dark text-white py-3">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-circle bg-light text-primary d-flex align-items-center justify-content-center fw-bold"
                    style={{ width: "45px", height: "45px", fontSize: "1.2rem" }}
                  >
                    {getCandidateName().charAt(0).toUpperCase()}
                  </div>
                  <div className="overflow-hidden">
                    <div className="fw-bold text-truncate">{getCandidateName()}</div>
                    <div className="small text-white-50 font-monospace">{getArn()}</div>
                  </div>
                </div>
              </div>

              <div className="list-group list-group-flush rounded-bottom">
                <button
                  type="button"
                  className={`list-group-item list-group-item-action d-flex align-items-center justify-content-between ${
                    activeTab === "dashboard" ? "active bg-primary border-primary" : ""
                  }`}
                  onClick={() => setActiveTab("dashboard")}
                >
                  <div className="d-flex align-items-center gap-2">
                    <FontAwesomeIcon icon={faGraduationCap} />
                    <span>Dashboard Overview</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`list-group-item list-group-item-action d-flex align-items-center justify-content-between ${
                    activeTab === "my_profile" ? "active bg-primary border-primary" : ""
                  }`}
                  onClick={() => setActiveTab("my_profile")}
                >
                  <div className="d-flex align-items-center gap-2">
                    <FontAwesomeIcon icon={faUserCheck} />
                    <span>Personal Profile</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`list-group-item list-group-item-action d-flex align-items-center justify-content-between ${
                    activeTab === "applications" ? "active bg-primary border-primary" : ""
                  }`}
                  onClick={() => setActiveTab("applications")}
                >
                  <div className="d-flex align-items-center gap-2">
                    <FontAwesomeIcon icon={faFileAlt} />
                    <span>My Applications</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`list-group-item list-group-item-action d-flex align-items-center justify-content-between ${
                    activeTab === "academics" ? "active bg-primary border-primary" : ""
                  }`}
                  onClick={() => setActiveTab("academics")}
                >
                  <div className="d-flex align-items-center gap-2">
                    <FontAwesomeIcon icon={faBookOpen} />
                    <span>Academics & Syllabus</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`list-group-item list-group-item-action d-flex align-items-center justify-content-between ${
                    activeTab === "sem_exam" ? "active bg-primary border-primary" : ""
                  }`}
                  onClick={() => setActiveTab("sem_exam")}
                >
                  <div className="d-flex align-items-center gap-2">
                    <FontAwesomeIcon icon={faIdCard} />
                    <span>Semester Examination</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`list-group-item list-group-item-action d-flex align-items-center justify-content-between ${
                    activeTab === "sem_exam_results" ? "active bg-primary border-primary" : ""
                  }`}
                  onClick={() => setActiveTab("sem_exam_results")}
                >
                  <div className="d-flex align-items-center gap-2">
                    <FontAwesomeIcon icon={faPoll} />
                    <span>Semester Results</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`list-group-item list-group-item-action d-flex align-items-center justify-content-between ${
                    activeTab === "rescrutiny" ? "active bg-primary border-primary" : ""
                  }`}
                  onClick={() => setActiveTab("rescrutiny")}
                >
                  <div className="d-flex align-items-center gap-2">
                    <FontAwesomeIcon icon={faSearch} />
                    <span>Marks Re-scrutiny</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`list-group-item list-group-item-action d-flex align-items-center justify-content-between ${
                    activeTab === "certificate" ? "active bg-primary border-primary" : ""
                  }`}
                  onClick={() => setActiveTab("certificate")}
                >
                  <div className="d-flex align-items-center gap-2">
                    <FontAwesomeIcon icon={faAward} />
                    <span>Certificate & Transcript</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`list-group-item list-group-item-action d-flex align-items-center justify-content-between ${
                    activeTab === "printhub" ? "active bg-primary border-primary" : ""
                  }`}
                  onClick={() => setActiveTab("printhub")}
                >
                  <div className="d-flex align-items-center gap-2">
                    <FontAwesomeIcon icon={faPrint} />
                    <span>Print Hub</span>
                  </div>
                  <span className="badge bg-warning text-dark">Admit Ready</span>
                </button>
              </div>
            </div>

            {/* Distance Education Centre Contact Box */}
            <div className="card shadow-sm border-0">
              <div className="card-body p-3">
                <div className="d-flex align-items-center gap-2 mb-2 text-dark fw-bold small">
                  <FontAwesomeIcon icon={faUniversity} className="text-secondary" />
                  <span>DISTANCE EDUCATION CENTRE</span>
                </div>
                <p className="text-muted small mb-0" style={{ fontSize: "0.8rem", lineHeight: "1.4" }}>
                  Barak Upatyaka Banga Sahitya O Sanskriti Sammelan<br />
                  Banga Bhawan, Silchar - 788001, Cachar, Assam
                </p>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="col-12 col-lg-9">
            {loading ? (
              <div className="card shadow-sm border-0 p-5 text-center">
                <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
                <div className="text-muted">Loading candidate registration records...</div>
              </div>
            ) : (
              <>
                {/* TAB 1: DASHBOARD OVERVIEW */}
                {activeTab === "dashboard" && (
                  <div className="d-flex flex-column gap-4">
                    {/* Welcome Banner */}
                    <div
                      className="card shadow-sm border-0 text-white overflow-hidden"
                      style={{ background: "linear-gradient(135deg, #224263 0%, #15293d 100%)" }}
                    >
                      <div className="card-body p-4">
                        <div className="row align-items-center">
                          <div className="col-12 col-md-8">
                            <span className="badge bg-warning text-dark mb-2 px-2 py-1">
                              Academic Session 2025–2026 (9th Batch)
                            </span>
                            <h3 className="fw-bold mb-1">Welcome back, {getCandidateName()}!</h3>
                            <p className="text-white-50 mb-3 small">
                              Admission Registration Number (ARN): <strong className="text-white">{getArn()}</strong>
                            </p>
                            <div className="d-flex flex-wrap gap-2">
                              <button
                                className="btn btn-warning btn-sm fw-bold d-flex align-items-center gap-2"
                                onClick={() => router.push("/candidate/dat-admit-card")}
                              >
                                <FontAwesomeIcon icon={faIdCard} />
                                <span>Download DAT-25 Admit Card</span>
                              </button>
                              <button
                                className="btn btn-outline-light btn-sm d-flex align-items-center gap-2"
                                onClick={() => setActiveTab("my_profile")}
                              >
                                <FontAwesomeIcon icon={faUserCheck} />
                                <span>View Registration Details</span>
                              </button>
                            </div>
                          </div>
                          <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0 d-none d-md-block">
                            <FontAwesomeIcon icon={faGraduationCap} style={{ fontSize: "5rem", opacity: 0.15 }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Quick Status Cards */}
                    <div className="row g-3">
                      <div className="col-12 col-sm-6 col-md-4">
                        <div className="card shadow-sm border-0 h-100">
                          <div className="card-body p-3">
                            <div className="text-muted small mb-1">Admission Test Status</div>
                            <div className="fw-bold text-success fs-5">CONFIRMED</div>
                            <div className="small text-muted mt-1">DCBL Admission Test 2025</div>
                          </div>
                        </div>
                      </div>

                      <div className="col-12 col-sm-6 col-md-4">
                        <div className="card shadow-sm border-0 h-100">
                          <div className="card-body p-3">
                            <div className="text-muted small mb-1">Examination Centre</div>
                            <div className="fw-bold text-primary fs-5">{getCentre()}</div>
                            <div className="small text-truncate text-muted mt-1" title={getVenue()}>{getVenue()}</div>
                          </div>
                        </div>
                      </div>

                      <div className="col-12 col-sm-6 col-md-4">
                        <div className="card shadow-sm border-0 h-100">
                          <div className="text-muted small mb-1">Studied Bengali in Class 10</div>
                          <div className={`fw-bold fs-5 ${bengaliStatus === "YES" ? "text-success" : "text-danger"}`}>
                            {bengaliStatus}
                          </div>
                          <div className="small text-muted mt-1">HSLC Passing Year: {getHslc()}</div>
                        </div>
                      </div>
                    </div>

                    {/* Quick Access Grid */}
                    <div className="card shadow-sm border-0">
                      <div className="card-header bg-white py-3 fw-bold text-dark d-flex justify-content-between align-items-center">
                        <span>Candidate Quick Actions</span>
                        <span className="badge bg-light text-secondary border">Online Services</span>
                      </div>
                      <div className="card-body p-4">
                        <div className="row g-3">
                          <div className="col-12 col-md-6">
                            <div className="p-3 border rounded bg-light d-flex justify-content-between align-items-center">
                              <div>
                                <div className="fw-bold text-dark">DAT-25 Admit Card</div>
                                <div className="small text-muted">A4 Printable Hall Ticket for Admission Test</div>
                              </div>
                              <button
                                className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                                onClick={() => router.push("/candidate/dat-admit-card")}
                              >
                                <span>Download</span>
                                <FontAwesomeIcon icon={faArrowRight} />
                              </button>
                            </div>
                          </div>

                          <div className="col-12 col-md-6">
                            <div className="p-3 border rounded bg-light d-flex justify-content-between align-items-center">
                              <div>
                                <div className="fw-bold text-dark">Personal Particulars</div>
                                <div className="small text-muted">Review permanent records & centre allocation</div>
                              </div>
                              <button
                                className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
                                onClick={() => setActiveTab("my_profile")}
                              >
                                <span>View</span>
                                <FontAwesomeIcon icon={faArrowRight} />
                              </button>
                            </div>
                          </div>

                          <div className="col-12 col-md-6">
                            <div className="p-3 border rounded bg-light d-flex justify-content-between align-items-center">
                              <div>
                                <div className="fw-bold text-dark">Print Hub</div>
                                <div className="small text-muted">Download Admit Cards & Admission Slips</div>
                              </div>
                              <button
                                className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
                                onClick={() => setActiveTab("printhub")}
                              >
                                <span>Access</span>
                                <FontAwesomeIcon icon={faArrowRight} />
                              </button>
                            </div>
                          </div>

                          <div className="col-12 col-md-6">
                            <div className="p-3 border rounded bg-light d-flex justify-content-between align-items-center">
                              <div>
                                <div className="fw-bold text-dark">Marks Re-scrutiny</div>
                                <div className="small text-muted">Post-exam evaluation verification requests</div>
                              </div>
                              <button
                                className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
                                onClick={() => setActiveTab("rescrutiny")}
                              >
                                <span>Panel</span>
                                <FontAwesomeIcon icon={faArrowRight} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: PERSONAL PROFILE */}
                {activeTab === "my_profile" && (
                  <div className="d-flex flex-column gap-4">
                    <div className="card shadow-sm border-0">
                      <div className="card-header bg-white py-3 fw-bold text-dark d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-2">
                          <FontAwesomeIcon icon={faUserCheck} className="text-primary" />
                          <span>Personal Particulars & Registration Record</span>
                        </div>
                        <span className="badge bg-primary">Offline 9th Batch</span>
                      </div>
                      <div className="card-body p-4">
                        {/* Section 1: Identity & Contact Details */}
                        <h6 className="fw-bold text-primary border-bottom pb-2 mb-3">
                          1. Identity & Contact Details
                        </h6>
                        <div className="row g-3 mb-4">
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Full Candidate Name:</span>
                            <span className="fw-bold fs-6 text-dark">{getCandidateName()}</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Admission Registration No. (ARN):</span>
                            <span className="fw-bold fs-6 font-monospace text-primary">{getArn()}</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Registered Mobile Number:</span>
                            <span className="fw-semibold font-monospace">{getMobile()}</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Registered Email ID:</span>
                            <span className="fw-semibold">{getEmail()}</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Date of Birth:</span>
                            <span className="fw-semibold">{getDob()}</span>
                          </div>
                        </div>

                        {/* Section 2: Parentage & Academic Background */}
                        <h6 className="fw-bold text-primary border-bottom pb-2 mb-3">
                          2. Parentage & Academic Background
                        </h6>
                        <div className="row g-3 mb-4">
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Father's Name:</span>
                            <span className="fw-semibold">{getFather()}</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Mother's Name:</span>
                            <span className="fw-semibold">{getMother()}</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">HSLC Passing Year:</span>
                            <span className="fw-semibold">{getHslc()}</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Studied Bengali in Class 10 (HSLC):</span>
                            <span className={`fw-bold ${bengaliStatus === "YES" ? "text-success" : "text-danger"}`}>
                              {bengaliStatus}
                            </span>
                          </div>
                          <div className="col-12">
                            <span className="text-muted small d-block">Course & Programme:</span>
                            <span className="fw-semibold">
                              Diploma in Bengali Language (DCBL) — Academic Session: 2025–2026
                            </span>
                          </div>
                        </div>

                        {/* Section 3: Domicile & Examination Centre */}
                        <h6 className="fw-bold text-primary border-bottom pb-2 mb-3">
                          3. Domicile & Examination Centre
                        </h6>
                        <div className="row g-3 mb-4">
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">District:</span>
                            <span className="fw-semibold">{getDistrict()}</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">State:</span>
                            <span className="fw-semibold">{getState()}</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Centre:</span>
                            <span className="fw-bold text-primary">{getCentre()}</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Venue:</span>
                            <span className="fw-semibold">{getVenue()}</span>
                          </div>
                          <div className="col-12">
                            <span className="text-muted small d-block">DAT Admit Card:</span>
                            <span className="badge bg-success">Ready for Download</span>
                          </div>
                        </div>

                        {/* Section 4: Academic Registration Particulars */}
                        <h6 className="fw-bold text-primary border-bottom pb-2 mb-3">
                          4. Academic Registration Particulars
                        </h6>
                        <div className="row g-3">
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Academic Session:</span>
                            <span className="fw-semibold">2025–2026</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Batch Reference:</span>
                            <span className="fw-semibold">9th Batch (Offline Admitted)</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Registration Category:</span>
                            <span className="fw-semibold">DCBL Admission Test (DAT-25)</span>
                          </div>
                          <div className="col-12 col-md-6">
                            <span className="text-muted small d-block">Distance Education Centre:</span>
                            <span className="fw-semibold">Barak Upatyaka Banga Sahitya O Sanskriti Sammelan</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Change Password Card with Captcha */}
                    <div className="card shadow-sm border-0">
                      <div className="card-header bg-white py-3 fw-bold text-dark d-flex align-items-center gap-2">
                        <FontAwesomeIcon icon={faKey} className="text-warning" />
                        <span>Security & Password Management</span>
                      </div>
                      <div className="card-body p-4">
                        {pwdMsg.text && (
                          <div className={`alert alert-${pwdMsg.type} alert-dismissible fade show`} role="alert">
                            {pwdMsg.text}
                          </div>
                        )}

                        <form onSubmit={handlePasswordChange}>
                          <div className="row g-3">
                            <div className="col-12 col-md-4">
                              <label className="form-label small fw-semibold">Current Password</label>
                              <div className="input-group">
                                <input
                                  type={showOldPass ? "text" : "password"}
                                  className="form-control"
                                  value={oldPassword}
                                  onChange={(e) => setOldPassword(e.target.value)}
                                  placeholder="Enter current password"
                                  required
                                />
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary"
                                  onClick={() => setShowOldPass(!showOldPass)}
                                >
                                  <FontAwesomeIcon icon={showOldPass ? faEyeSlash : faEye} />
                                </button>
                              </div>
                            </div>

                            <div className="col-12 col-md-4">
                              <label className="form-label small fw-semibold">New Password</label>
                              <div className="input-group">
                                <input
                                  type={showNewPass ? "text" : "password"}
                                  className="form-control"
                                  value={newPassword}
                                  onChange={(e) => setNewPassword(e.target.value)}
                                  placeholder="Min. 8 characters"
                                  required
                                />
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary"
                                  onClick={() => setShowNewPass(!showNewPass)}
                                >
                                  <FontAwesomeIcon icon={showNewPass ? faEyeSlash : faEye} />
                                </button>
                              </div>
                            </div>

                            <div className="col-12 col-md-4">
                              <label className="form-label small fw-semibold">Confirm New Password</label>
                              <div className="input-group">
                                <input
                                  type={showConfirmPass ? "text" : "password"}
                                  className="form-control"
                                  value={confirmPassword}
                                  onChange={(e) => setConfirmPassword(e.target.value)}
                                  placeholder="Re-enter new password"
                                  required
                                />
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary"
                                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                                >
                                  <FontAwesomeIcon icon={showConfirmPass ? faEyeSlash : faEye} />
                                </button>
                              </div>
                            </div>

                            {/* Math Captcha */}
                            <div className="col-12 col-md-6">
                              <label className="form-label small fw-semibold">Security Math Verification</label>
                              <div className="d-flex align-items-center gap-2">
                                <div className="badge bg-light text-dark border p-2 fs-6 font-monospace">
                                  {captchaNum1} + {captchaNum2} = ?
                                </div>
                                <input
                                  type="number"
                                  className="form-control"
                                  style={{ maxWidth: "120px" }}
                                  value={captchaInput}
                                  onChange={(e) => setCaptchaInput(e.target.value)}
                                  placeholder="Answer"
                                  required
                                />
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary btn-sm"
                                  onClick={refreshCaptcha}
                                  title="Refresh Math Captcha"
                                >
                                  <FontAwesomeIcon icon={faSync} />
                                </button>
                              </div>
                            </div>

                            <div className="col-12 col-md-6 d-flex align-items-end">
                              <button
                                type="submit"
                                className="btn btn-primary w-100"
                                disabled={pwdLoading}
                              >
                                {pwdLoading ? (
                                  <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    Updating Password...
                                  </>
                                ) : (
                                  "Update Password"
                                )}
                              </button>
                            </div>
                          </div>
                        </form>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: MY APPLICATIONS */}
                {activeTab === "applications" && (
                  <div className="card shadow-sm border-0">
                    <div className="card-header bg-white py-3 fw-bold text-dark d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center gap-2">
                        <FontAwesomeIcon icon={faFileAlt} className="text-primary" />
                        <span>My Program Applications</span>
                      </div>
                      <span className="badge bg-success">Active Enrolment</span>
                    </div>
                    <div className="card-body p-4">
                      <div className="table-responsive">
                        <table className="table table-bordered align-middle mb-0">
                          <thead className="table-light">
                            <tr>
                              <th>Application No. / ARN</th>
                              <th>Course Programme</th>
                              <th>Batch / Session</th>
                              <th>Status</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="font-monospace fw-bold text-primary">{getArn()}</td>
                              <td>Diploma in Bengali Language (DCBL)</td>
                              <td>9th Batch (2025–2026)</td>
                              <td>
                                <span className="badge bg-success">Admitted & Confirmed</span>
                              </td>
                              <td>
                                <button
                                  className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                                  onClick={() => router.push("/candidate/dat-admit-card")}
                                >
                                  <FontAwesomeIcon icon={faIdCard} />
                                  <span>Admit Card</span>
                                </button>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 4: ACADEMICS & SYLLABUS */}
                {activeTab === "academics" && (
                  <div className="card shadow-sm border-0">
                    <div className="card-header bg-white py-3 fw-bold text-dark d-flex align-items-center gap-2">
                      <FontAwesomeIcon icon={faBookOpen} className="text-primary" />
                      <span>Curriculum & Academic Structure</span>
                    </div>
                    <div className="card-body p-4">
                      <div className="row g-4">
                        <div className="col-12 col-md-6">
                          <div className="border rounded p-3 h-100 bg-light">
                            <h6 className="fw-bold text-primary mb-2">Semester 1 Modules</h6>
                            <ul className="list-unstyled small mb-0 d-flex flex-column gap-2 text-secondary">
                              <li>• DCBL-101: Bengali Language & Grammar Fundamentals</li>
                              <li>• DCBL-102: Introduction to Bengali Prose & Essays</li>
                              <li>• DCBL-103: Cultural & Literary Heritage of Barak Valley</li>
                            </ul>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="border rounded p-3 h-100 bg-light">
                            <h6 className="fw-bold text-primary mb-2">Semester 2 Modules</h6>
                            <ul className="list-unstyled small mb-0 d-flex flex-column gap-2 text-secondary">
                              <li>• DCBL-201: Modern Bengali Poetry & Drama</li>
                              <li>• DCBL-202: Translation Studies & Practical Composition</li>
                              <li>• DCBL-203: Comprehensive Project & Viva-Voce</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 5: SEMESTER EXAMINATION */}
                {activeTab === "sem_exam" && (
                  <div className="card shadow-sm border-0">
                    <div className="card-header bg-white py-3 fw-bold text-dark d-flex align-items-center gap-2">
                      <FontAwesomeIcon icon={faIdCard} className="text-primary" />
                      <span>Semester Examination Portal</span>
                    </div>
                    <div className="card-body p-4">
                      <div className="alert alert-info d-flex align-items-center gap-3 mb-0" role="alert">
                        <FontAwesomeIcon icon={faInfoCircle} className="fs-4" />
                        <div>
                          <strong>Semester 1 Examination Schedule:</strong><br />
                          Semester examinations will be announced after completion of contact classes. Please refer to your DAT-25 Admission Test schedule.
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 6: SEMESTER RESULTS */}
                {activeTab === "sem_exam_results" && (
                  <div className="card shadow-sm border-0">
                    <div className="card-header bg-white py-3 fw-bold text-dark d-flex align-items-center gap-2">
                      <FontAwesomeIcon icon={faPoll} className="text-primary" />
                      <span>Semester Examination Results</span>
                    </div>
                    <div className="card-body p-4 text-center">
                      <FontAwesomeIcon icon={faPoll} className="text-muted mb-3" style={{ fontSize: "3rem" }} />
                      <h5 className="fw-bold text-dark">No Published Results Yet</h5>
                      <p className="text-muted small mb-0">
                        Semester examination results for Session 2025–2026 will appear here upon completion of evaluations.
                      </p>
                    </div>
                  </div>
                )}

                {/* TAB 7: MARKS RE-SCRUTINY PANEL */}
                {activeTab === "rescrutiny" && (
                  <CandidateRescrutinyPanel
                    candidateMobile={getMobile()}
                    candidateName={getCandidateName()}
                    candidateArn={getArn()}
                  />
                )}

                {/* TAB 8: CERTIFICATE & TRANSCRIPT */}
                {activeTab === "certificate" && (
                  <div className="card shadow-sm border-0">
                    <div className="card-header bg-white py-3 fw-bold text-dark d-flex align-items-center gap-2">
                      <FontAwesomeIcon icon={faAward} className="text-primary" />
                      <span>Certificate & Grade Transcript</span>
                    </div>
                    <div className="card-body p-4 text-center">
                      <FontAwesomeIcon icon={faAward} className="text-muted mb-3" style={{ fontSize: "3rem" }} />
                      <h5 className="fw-bold text-dark">Certificate Generation Pending</h5>
                      <p className="text-muted small mb-0">
                        Official Diploma Certificates and Grade Transcripts will be available for download post completion of the diploma programme.
                      </p>
                    </div>
                  </div>
                )}

                {/* TAB 9: PRINT HUB */}
                {activeTab === "printhub" && (
                  <div className="d-flex flex-column gap-4">
                    <div className="card shadow-sm border-0">
                      <div className="card-header bg-white py-3 fw-bold text-dark d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-2">
                          <FontAwesomeIcon icon={faPrint} className="text-primary" />
                          <span>Candidate Print Hub</span>
                        </div>
                        <span className="badge bg-primary">A4 Printable Records</span>
                      </div>
                      <div className="card-body p-4">
                        <div className="row g-4">
                          <div className="col-12 col-md-6">
                            <div className="border rounded p-4 h-100 d-flex flex-column justify-content-between bg-light">
                              <div>
                                <div className="d-flex align-items-center gap-2 mb-2">
                                  <FontAwesomeIcon icon={faIdCard} className="text-primary fs-5" />
                                  <h6 className="fw-bold mb-0">DAT-25 Admit Card</h6>
                                </div>
                                <p className="text-muted small mb-3">
                                  Official hall ticket for DCBL Admission Test 2025. Required for entry into the allocated examination hall.
                                </p>
                              </div>
                              <button
                                className="btn btn-primary d-flex align-items-center justify-content-center gap-2 w-100"
                                onClick={() => router.push("/candidate/dat-admit-card")}
                              >
                                <FontAwesomeIcon icon={faDownload} />
                                <span>View & Print Admit Card</span>
                              </button>
                            </div>
                          </div>

                          <div className="col-12 col-md-6">
                            <div className="border rounded p-4 h-100 d-flex flex-column justify-content-between bg-light">
                              <div>
                                <div className="d-flex align-items-center gap-2 mb-2">
                                  <FontAwesomeIcon icon={faFileDownload} className="text-success fs-5" />
                                  <h6 className="fw-bold mb-0">Official Admission Slip</h6>
                                </div>
                                <p className="text-muted small mb-3">
                                  Registration slip with student particulars, course details, and verified offline registration status.
                                </p>
                              </div>
                              <button
                                className="btn btn-outline-success d-flex align-items-center justify-content-center gap-2 w-100"
                                onClick={() => router.push("/candidate/admission-slip")}
                              >
                                <FontAwesomeIcon icon={faDownload} />
                                <span>Download Admission Slip</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-dark text-white py-3 mt-auto border-top">
        <div className="container-fluid text-center small text-white-50">
          <div>Distance Education Centre | Barak Upatyaka Banga Sahitya O Sanskriti Sammelan</div>
          <div style={{ fontSize: "0.75rem" }} className="mt-1">
            Banga Bhawan, Club Road, Silchar - 788001, Cachar, Assam | DCBL Portal Version 9.0
          </div>
        </div>
      </footer>
    </div>
  );
}