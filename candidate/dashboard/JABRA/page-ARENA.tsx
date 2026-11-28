
"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faLock,
  faFileAlt,
  faGraduationCap,
  faPenNib,
  faPoll,
  faSearch,
  faAward,
  faPrint,
  faSignOutAlt,
  faHeadset,
  faClock,
  faBars,
  faTimes,
  faDownload,
  faCheckCircle,
  faTimesCircle,
  faSync,
  faExclamationTriangle,
  faShieldAlt,
  faBook,
  faExternalLinkAlt,
  faEye,
  faEyeSlash,
  faIdCard,
  faMapMarkerAlt,
  faEnvelope,
  faPhone,
  faCalendarAlt
} from "@fortawesome/free-solid-svg-icons";

// Universal Candidate Interface matching DAT25 schema
interface CandidateProfile {
  arn: string;
  name: string;
  father_name: string;
  mother_name: string;
  dob: string;
  gender?: string;
  mobile: string;
  email: string;
  address: string;
  district?: string;
  state?: string;
  hslc_year: string;
  studied_bengali_10: "Yes" | "No";
  exam_centre: string;
  study_centre?: string;
  exam_venue?: string;
  category?: string;
  status?: string;
  roll_no?: string;
}

export default function CandidateDashboardPage() {
  const router = useRouter();

  // -------------------------------------------------------------
  // Universal States & Hydration
  // -------------------------------------------------------------
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>("my_profile");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>("");

  // Change Password Form State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [pwMessage, setPwMessage] = useState<{ type: "success" | "danger"; text: string } | null>(null);

  // Certificate subtab
  const [certSubTab, setCertSubTab] = useState<"eligibility" | "apply" | "status">("eligibility");

  // Semester Exam form selection
  const [examType, setExamType] = useState<"REGULAR" | "ARREARS">("REGULAR");
  const [selectedCentre, setSelectedCentre] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [utrDate, setUtrDate] = useState("");
  const [semExamSubmitted, setSemExamSubmitted] = useState(false);

  // Rescrutiny form state
  const [rescrutinyRoll, setRescrutinyRoll] = useState("");
  const [selectedPapers, setSelectedPapers] = useState<string[]>([]);
  const [rescrutinyUtr, setRescrutinyUtr] = useState("");
  const [rescrutinySubmitted, setRescrutinySubmitted] = useState(false);

  // -------------------------------------------------------------
  // Clock Engine
  // -------------------------------------------------------------
  useEffect(() => {
    setIsMounted(true);
    const updateLiveClock = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      };
      setCurrentTime(now.toLocaleString("en-GB", options));
    };
    updateLiveClock();
    const timer = setInterval(updateLiveClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // -------------------------------------------------------------
  // Captcha Generator
  // -------------------------------------------------------------
  const generateCaptcha = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
    setCaptchaInput("");
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  // -------------------------------------------------------------
  // Universal Hydration Engine (For ANY registered candidate)
  // -------------------------------------------------------------
  useEffect(() => {
    const hydrateCandidate = async () => {
      try {
        const storedToken = localStorage.getItem("dcbl_token");
        const storedArn =
          localStorage.getItem("candidate_arn") ||
          localStorage.getItem("candidate_user");

        if (!storedToken && !storedArn) {
          router.push("/candidate/login");
          return;
        }

        // 1. Fetch from live profile API
        const targetArn = storedArn || "";
        const res = await fetch(`/api/candidate/profile?arn=${encodeURIComponent(targetArn)}`, {
          headers: {
            Authorization: storedToken ? `Bearer ${storedToken}` : "",
          },
        });

        if (res.ok) {
          const data = await res.json();
          if (data && (data.candidate || data.user)) {
            const raw = data.candidate || data.user;
            setProfile({
              arn: raw.arn || targetArn,
              name: raw.name || "CANDIDATE",
              father_name: raw.father_name || raw.father || "N/A",
              mother_name: raw.mother_name || raw.mother || "N/A",
              dob: raw.dob || "N/A",
              gender: raw.gender || "Not Specified",
              mobile: raw.mobile || "N/A",
              email: raw.email || "N/A",
              address: raw.address || "Permanent Residence on Record",
              district: raw.district || raw.residence_district || "N/A",
              state: raw.state || raw.residence_state || "Assam",
              hslc_year: String(raw.hslc_year || "N/A"),
              studied_bengali_10:
                String(raw.studied_bengali_10).toLowerCase() === "yes" ? "Yes" : "No",
              exam_centre: raw.exam_centre || raw.centre || "SILCHAR",
              study_centre: raw.study_centre || "Distance Education Centre, Silchar",
              exam_venue: raw.exam_venue || raw.venue || "Radhamadhab College, Silchar",
              category: raw.category || "DCBL (Diploma in Bengali Language)",
              status: raw.status || "VERIFIED & ACTIVE",
              roll_no: raw.roll_no || raw.class_roll || "",
            });
            setLoading(false);
            return;
          }
        }

        // 2. Fallback to cached candidate payload in localStorage
        const cachedUser = localStorage.getItem("candidate_user");
        if (cachedUser) {
          try {
            const raw = JSON.parse(cachedUser);
            setProfile({
              arn: raw.arn || storedArn || "DAT25-CANDIDATE",
              name: raw.name || "CANDIDATE",
              father_name: raw.father_name || raw.father || "N/A",
              mother_name: raw.mother_name || raw.mother || "N/A",
              dob: raw.dob || "N/A",
              gender: raw.gender || "Not Specified",
              mobile: raw.mobile || "N/A",
              email: raw.email || "N/A",
              address: raw.address || "Permanent Residence on Record",
              district: raw.district || raw.residence_district || "N/A",
              state: raw.state || raw.residence_state || "Assam",
              hslc_year: String(raw.hslc_year || "N/A"),
              studied_bengali_10:
                String(raw.studied_bengali_10).toLowerCase() === "yes" ? "Yes" : "No",
              exam_centre: raw.exam_centre || raw.centre || "SILCHAR",
              study_centre: raw.study_centre || "Distance Education Centre, Silchar",
              exam_venue: raw.exam_venue || raw.venue || "Radhamadhab College, Silchar",
              category: raw.category || "DCBL (Diploma in Bengali Language)",
              status: raw.status || "VERIFIED & ACTIVE",
              roll_no: raw.roll_no || raw.class_roll || "",
            });
            setLoading(false);
            return;
          } catch {
            // parse error
          }
        }

        // If neither resolved, redirect to login
        router.push("/candidate/login");
      } catch (err) {
        console.error("Dashboard Universal Hydration Error:", err);
        setLoading(false);
      }
    };

    hydrateCandidate();
  }, [router]);

  // Universal date formatting helper: produces "dd mmmm yyyy"
  const formatUniversalDate = (rawDate?: string): string => {
    if (!rawDate) return "N/A";
    const trimmed = rawDate.trim();
    if (/^\d{1,2}\s+[A-Za-z]+\s+\d{4}$/.test(trimmed)) {
      return trimmed;
    }
    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      });
    }
    return trimmed;
  };

  // -------------------------------------------------------------
  // Password Validation Checklist Rules
  // -------------------------------------------------------------
  const pwHasLength = newPassword.length >= 8;
  const pwHasLower = /[a-z]/.test(newPassword);
  const pwHasUpper = /[A-Z]/.test(newPassword);
  const pwHasNumber = /[0-9]/.test(newPassword);
  const pwMatches = newPassword !== "" && newPassword === confirmPassword;
  const pwIsValid = pwHasLength && pwHasLower && pwHasUpper && pwHasNumber && pwMatches;

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);

    if (!currentPassword) {
      setPwMessage({ type: "danger", text: "Please enter your current password." });
      return;
    }

    if (!pwIsValid) {
      setPwMessage({ type: "danger", text: "Please meet all password complexity requirements." });
      return;
    }

    if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setPwMessage({ type: "danger", text: "Security captcha does not match. Please try again." });
      generateCaptcha();
      return;
    }

    // Success response simulation
    setPwMessage({
      type: "success",
      text: "Your password has been changed successfully. Please remember your new password."
    });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setCaptchaInput("");
    generateCaptcha();
  };

  // -------------------------------------------------------------
  // Logout Engine
  // -------------------------------------------------------------
  const handleLogout = () => {
    localStorage.removeItem("dcbl_token");
    localStorage.removeItem("candidate_arn");
    localStorage.removeItem("candidate_user");
    localStorage.removeItem("dcbl_user");
    localStorage.removeItem("dcbl_login_time");
    router.push("/candidate/login");
  };

  // Download DAT Admit Card
  const handleDownloadAdmit = () => {
    if (!profile) return;
    window.open(`/candidate/admit-card?arn=${encodeURIComponent(profile.arn)}`, "_blank");
  };

  // -------------------------------------------------------------
  // Navigation Tabs Configuration
  // -------------------------------------------------------------
  const navTabs = [
    { id: "my_profile", label: "My Profile", icon: faUser },
    { id: "change_password", label: "Change Password", icon: faLock },
    { id: "applications", label: "Applications", icon: faFileAlt },
    { id: "academics", label: "Academics", icon: faGraduationCap },
    { id: "sem_exam", label: "Sem Exam", icon: faPenNib },
    { id: "sem_exam_results", label: "Sem Exam Results", icon: faPoll },
    { id: "rescrutiny", label: "Rescrutiny", icon: faSearch },
    { id: "certificate", label: "Certificate", icon: faAward },
    { id: "printhub", label: "Print Hub", icon: faPrint }
  ];

  // -------------------------------------------------------------
  // Render Loading Spinner
  // -------------------------------------------------------------
  if (loading) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center bg-light"
        style={{ minHeight: "100vh" }}
      >
        <div className="spinner-border text-primary mb-3" style={{ width: "3.5rem", height: "3.5rem" }} role="status">
          <span className="visually-hidden">Loading Dashboard...</span>
        </div>
        <p className="fw-semibold text-secondary mb-0">Universal Candidate Session Hydrating...</p>
        <small className="text-muted">Barak Upatyaka Banga Sahitya O Sanskriti Sammelan</small>
      </div>
    );
  }

  return (
    <div className="dcbl-dashboard-wrapper d-flex flex-column" style={{ minHeight: "100vh", backgroundColor: "#f4f6f9" }}>
      
      {/* =========================================================================
          TOP BAR (Steel Blue with Help Desk & Live Universal Clock)
      ========================================================================= */}
      <header
        className="py-1 px-3 d-flex flex-wrap justify-content-between align-items-center text-white"
        style={{
          backgroundColor: "var(--dcbl-steel-blue, #1B365D)",
          fontSize: "0.85rem",
          zIndex: 1030
        }}
      >
        <div className="d-flex align-items-center gap-2">
          <FontAwesomeIcon icon={faHeadset} style={{ color: "#D9C7B4" }} />
          <span>
            <strong className="d-none d-sm-inline">Help Desk:</strong> 70028 54548{" "}
            <span style={{ color: "#D9C7B4" }}>(11 AM - 3 PM, Working Days)</span>
          </span>
        </div>

        <div className="d-flex align-items-center gap-2" style={{ color: "#D9C7B4" }}>
          <FontAwesomeIcon icon={faClock} />
          <span>{isMounted ? currentTime : "Loading live clock..."}</span>
        </div>
      </header>

      {/* =========================================================================
          STICKY HEADER (Cream Background with Centered Logo & User Quick Action)
      ========================================================================= */}
      <div
        className="sticky-top shadow-sm py-2 px-3 d-flex align-items-center justify-content-between"
        style={{
          backgroundColor: "var(--dcbl-cream, #FBF9F5)",
          borderBottom: "2px solid #e2e8f0",
          zIndex: 1025
        }}
      >
        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          className="btn btn-outline-secondary d-lg-none"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          <FontAwesomeIcon icon={mobileMenuOpen ? faTimes : faBars} />
        </button>

        {/* Centered Brand Header Logo */}
        <div className="flex-grow-1 text-center">
          <Link href="/" className="d-inline-block text-decoration-none">
            <Image
              src="/brand-name-dcbl-portal.png"
              alt="DCBL Online Portal - Barak Upatyaka Banga Sahitya O Sanskriti Sammelan"
              width={375}
              height={75}
              priority
              className="header-brand-logo img-fluid"
              style={{ maxHeight: "65px", width: "auto" }}
            />
          </Link>
        </div>

        {/* Header Right Quick Action: ARN Badge & Logout */}
        <div className="d-flex align-items-center gap-2">
          <div className="d-none d-md-flex flex-column text-end">
            <span className="fw-bold text-dark" style={{ fontSize: "0.88rem" }}>
              {profile?.name}
            </span>
            <span className="badge bg-secondary" style={{ fontSize: "0.72rem" }}>
              {profile?.arn}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1"
            onClick={handleLogout}
            title="Log Out of Candidate Portal"
          >
            <FontAwesomeIcon icon={faSignOutAlt} />
            <span className="d-none d-sm-inline">Logout</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          MAIN CONTAINER (Sidebar + Dashboard Content Area)
      ========================================================================= */}
      <div className="container-fluid flex-grow-1 d-flex p-0">
        <div className="row g-0 flex-grow-1 w-100">

          {/* -------------------------------------------------------------
              DARK SIDEBAR (260px, #1e2229)
          ------------------------------------------------------------- */}
          <aside
            className={`col-lg-auto d-flex flex-column text-white ${
              mobileMenuOpen ? "d-block position-fixed start-0 top-0 h-100" : "d-none d-lg-flex"
            }`}
            style={{
              width: "260px",
              backgroundColor: "#1e2229",
              zIndex: 1040,
              minHeight: "100%",
              transition: "all 0.3s ease"
            }}
          >
            {/* Mobile close bar */}
            {mobileMenuOpen && (
              <div className="d-lg-none d-flex justify-content-between align-items-center p-3 border-bottom border-secondary">
                <span className="fw-bold text-white">Menu Navigation</span>
                <button
                  className="btn btn-sm btn-outline-light"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>
            )}

            {/* Candidate Identity Card in Sidebar */}
            <div className="p-3 border-bottom border-secondary text-center" style={{ backgroundColor: "#15181e" }}>
              <div
                className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-2 fw-bold"
                style={{ width: "52px", height: "52px", fontSize: "1.2rem", border: "2px solid #3b82f6" }}
              >
                {profile?.name ? profile.name.charAt(0) : "C"}
              </div>
              <h6 className="text-white mb-1 fw-bold text-truncate" title={profile?.name}>
                {profile?.name}
              </h6>
              <div className="badge bg-info text-dark mb-1" style={{ fontSize: "0.75rem" }}>
                {profile?.arn}
              </div>
              <div>
                <span className="badge bg-success" style={{ fontSize: "0.68rem" }}>
                  VERIFIED / ACTIVE
                </span>
              </div>
            </div>

            {/* Navigation List - 9 Tabs */}
            <nav className="flex-grow-1 py-2">
              <ul className="list-unstyled mb-0">
                {navTabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <li key={tab.id} className="px-2 my-1">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`btn w-100 text-start d-flex align-items-center gap-3 py-2 px-3 rounded-2 text-decoration-none border-0 ${
                          isActive
                            ? "bg-primary text-white fw-bold shadow-sm"
                            : "text-light bg-transparent hover-overlay"
                        }`}
                        style={{
                          fontSize: "0.9rem",
                          transition: "background 0.2s ease"
                        }}
                      >
                        <FontAwesomeIcon
                          icon={tab.icon}
                          style={{
                            width: "18px",
                            color: isActive ? "#ffffff" : "#94a3b8"
                          }}
                        />
                        <span>{tab.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Sidebar Footer Logout */}
            <div className="p-3 border-top border-secondary mt-auto" style={{ backgroundColor: "#15181e" }}>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-outline-danger w-100 btn-sm d-flex align-items-center justify-content-center gap-2"
              >
                <FontAwesomeIcon icon={faSignOutAlt} />
                <span>Log Out</span>
              </button>
            </div>
          </aside>

          {/* Backdrop for mobile navigation menu */}
          {mobileMenuOpen && (
            <div
              className="position-fixed top-0 start-0 w-100 h-100 bg-dark opacity-50 d-lg-none"
              style={{ zIndex: 1035 }}
              onClick={() => setMobileMenuOpen(false)}
            />
          )}

          {/* -------------------------------------------------------------
              CONTENT AREA (Right of Sidebar)
          ------------------------------------------------------------- */}
          <main className="col flex-grow-1 p-3 p-md-4" style={{ minWidth: 0 }}>
            {profile && (
              <>
                {/* =========================================================
                    TAB 1: MY PROFILE (Earlier Design + Full Hydration)
                ========================================================= */}
                {activeTab === "my_profile" && (
                  <div>
                    {/* Steel-Blue Header Banner */}
                    <div
                      className="card text-white shadow-sm border-0 mb-4 overflow-hidden"
                      style={{ backgroundColor: "var(--dcbl-steel-blue, #1B365D)" }}
                    >
                      <div className="card-body p-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                        <div>
                          <span className="badge bg-light text-primary mb-2 px-2 py-1 fw-bold">
                            SESSION: 2025-2026
                          </span>
                          <h3 className="card-title fw-bold text-uppercase mb-1">
                            {profile.name}
                          </h3>
                          <p className="mb-0 text-white-50 small">
                            ARN: <span className="text-white fw-bold">{profile.arn}</span> | DOB:{" "}
                            <span className="text-white">{formatUniversalDate(profile.dob)}</span> | Exam Centre:{" "}
                            <span className="text-white fw-bold">{profile.exam_centre}</span>
                          </p>
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={handleDownloadAdmit}
                            className="btn btn-warning text-dark fw-bold px-3 py-2 shadow-sm d-flex align-items-center gap-2"
                          >
                            <FontAwesomeIcon icon={faDownload} />
                            <span>Download DAT-2025 Admit Card</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 2-BOX PARTICULARS LAYOUT */}
                    <div className="row g-4">
                      
                      {/* BOX 1: Contact & Permanent Residence Particulars */}
                      <div className="col-12 col-xl-6">
                        <div className="card shadow-sm border-0 h-100">
                          <div
                            className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2"
                            style={{ borderLeft: "4px solid #1B365D" }}
                          >
                            <FontAwesomeIcon icon={faUser} className="text-primary" />
                            <h5 className="mb-0 fw-bold text-dark">
                              Contact & Permanent Residence Particulars
                            </h5>
                          </div>
                          <div className="card-body p-0">
                            <table className="table table-hover table-striped mb-0" style={{ fontSize: "0.9rem" }}>
                              <tbody>
                                <tr>
                                  <th className="w-40 ps-3 text-secondary py-2">Full Candidate Name</th>
                                  <td className="fw-bold text-dark py-2">{profile.name}</td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Father&apos;s Name</th>
                                  <td className="text-dark py-2">{profile.father_name}</td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Mother&apos;s Name</th>
                                  <td className="text-dark py-2">{profile.mother_name}</td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Date of Birth</th>
                                  <td className="fw-semibold text-dark py-2">
                                    {formatUniversalDate(profile.dob)}
                                  </td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Mobile Number</th>
                                  <td className="text-dark py-2">
                                    <FontAwesomeIcon icon={faPhone} className="text-muted me-1 small" />
                                    {profile.mobile}
                                  </td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Email Address</th>
                                  <td className="text-dark py-2">
                                    <FontAwesomeIcon icon={faEnvelope} className="text-muted me-1 small" />
                                    {profile.email}
                                  </td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Permanent Residence</th>
                                  <td className="text-dark py-2">
                                    <FontAwesomeIcon icon={faMapMarkerAlt} className="text-muted me-1 small" />
                                    {profile.address}
                                  </td>
                                </tr>
                                {/* Explicit Residence District */}
                                <tr>
                                  <th className="ps-3 text-secondary py-2 bg-light">Residence District</th>
                                  <td className="fw-bold text-primary py-2 bg-light">
                                    {profile.district || "N/A"}
                                  </td>
                                </tr>
                                {/* Explicit Residence State */}
                                <tr>
                                  <th className="ps-3 text-secondary py-2 bg-light">Residence State</th>
                                  <td className="fw-bold text-primary py-2 bg-light">
                                    {profile.state || "Assam"}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>

                      {/* BOX 2: Academic & DAT Examination Particulars */}
                      <div className="col-12 col-xl-6">
                        <div className="card shadow-sm border-0 h-100">
                          <div
                            className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2"
                            style={{ borderLeft: "4px solid #059669" }}
                          >
                            <FontAwesomeIcon icon={faGraduationCap} className="text-success" />
                            <h5 className="mb-0 fw-bold text-dark">
                              Academic & DAT Examination Particulars
                            </h5>
                          </div>
                          <div className="card-body p-0">
                            <table className="table table-hover table-striped mb-0" style={{ fontSize: "0.9rem" }}>
                              <tbody>
                                <tr>
                                  <th className="w-40 ps-3 text-secondary py-2">Admission Reg No (ARN)</th>
                                  <td className="fw-bold text-primary py-2">{profile.arn}</td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">HSLC (10th) Passing Year</th>
                                  <td className="text-dark py-2">{profile.hslc_year}</td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Studied Bengali in 10th</th>
                                  <td className="py-2">
                                    <span
                                      className={`badge ${
                                        profile.studied_bengali_10 === "Yes"
                                          ? "bg-success"
                                          : "bg-secondary"
                                      }`}
                                    >
                                      {profile.studied_bengali_10}
                                    </span>
                                  </td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Examination Centre</th>
                                  <td className="fw-bold text-dark py-2">{profile.exam_centre}</td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Allocated DAT Venue</th>
                                  <td className="text-dark py-2">{profile.exam_venue}</td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Programme Category</th>
                                  <td className="text-dark py-2">{profile.category}</td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Admission Status</th>
                                  <td className="py-2">
                                    <span className="badge bg-success-subtle text-success border border-success px-2 py-1 fw-bold">
                                      <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
                                      {profile.status}
                                    </span>
                                  </td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Assigned Study Centre</th>
                                  <td className="text-muted small py-2">{profile.study_centre}</td>
                                </tr>
                                <tr>
                                  <th className="ps-3 text-secondary py-2">Exam Hall Reporting</th>
                                  <td className="text-muted small py-2">
                                    10:30 AM (DAT Admission Test)
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

                {/* =========================================================
                    TAB 2: CHANGE PASSWORD (With Live Rules & Captcha)
                ========================================================= */}
                {activeTab === "change_password" && (
                  <div className="row justify-content-center">
                    <div className="col-12 col-md-8 col-lg-7">
                      <div className="card shadow-sm border-0">
                        <div
                          className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2"
                          style={{ borderLeft: "4px solid #1B365D" }}
                        >
                          <FontAwesomeIcon icon={faLock} className="text-primary" />
                          <h5 className="mb-0 fw-bold">Change Portal Password</h5>
                        </div>
                        <div className="card-body p-4">
                          
                          {/* DOB Default hint */}
                          <div className="alert alert-info py-2 px-3 small mb-3">
                            <strong>Note:</strong> Your initial default password was your Date of Birth in{" "}
                            <code>DDMonYYYY</code> format (e.g. <code>15Jul1991</code>, <code>01Jan1990</code>).
                          </div>

                          {pwMessage && (
                            <div className={`alert alert-${pwMessage.type} py-2 px-3 small mb-3`}>
                              {pwMessage.text}
                            </div>
                          )}

                          <form onSubmit={handleChangePassword}>
                            {/* Current Password */}
                            <div className="mb-3">
                              <label className="form-label fw-semibold small text-secondary">
                                Current Password <span className="text-danger">*</span>
                              </label>
                              <div className="input-group">
                                <input
                                  type={showCurrentPw ? "text" : "password"}
                                  className="form-control"
                                  value={currentPassword}
                                  onChange={(e) => setCurrentPassword(e.target.value)}
                                  placeholder="Enter current password"
                                  required
                                />
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary"
                                  onClick={() => setShowCurrentPw(!showCurrentPw)}
                                >
                                  <FontAwesomeIcon icon={showCurrentPw ? faEyeSlash : faEye} />
                                </button>
                              </div>
                            </div>

                            {/* New Password */}
                            <div className="mb-3">
                              <label className="form-label fw-semibold small text-secondary">
                                New Password <span className="text-danger">*</span>
                              </label>
                              <div className="input-group">
                                <input
                                  type={showNewPw ? "text" : "password"}
                                  className="form-control"
                                  value={newPassword}
                                  onChange={(e) => setNewPassword(e.target.value)}
                                  placeholder="Enter new strong password"
                                  required
                                />
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary"
                                  onClick={() => setShowNewPw(!showNewPw)}
                                >
                                  <FontAwesomeIcon icon={showNewPw ? faEyeSlash : faEye} />
                                </button>
                              </div>
                            </div>

                            {/* Confirm Password */}
                            <div className="mb-3">
                              <label className="form-label fw-semibold small text-secondary">
                                Confirm New Password <span className="text-danger">*</span>
                              </label>
                              <input
                                type="password"
                                className="form-control"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Re-enter new password"
                                required
                              />
                            </div>

                            {/* Live Password Rules Checklist */}
                            <div className="p-3 bg-light rounded-3 mb-3 border small">
                              <span className="fw-bold d-block mb-2 text-dark">
                                Password Requirements Checklist:
                              </span>
                              <div className="d-flex flex-column gap-1">
                                <span className={pwHasLength ? "text-success fw-semibold" : "text-muted"}>
                                  <FontAwesomeIcon
                                    icon={pwHasLength ? faCheckCircle : faTimesCircle}
                                    className="me-2"
                                  />
                                  At least 8 characters
                                </span>
                                <span className={pwHasLower ? "text-success fw-semibold" : "text-muted"}>
                                  <FontAwesomeIcon
                                    icon={pwHasLower ? faCheckCircle : faTimesCircle}
                                    className="me-2"
                                  />
                                  At least 1 lowercase letter (a-z)
                                </span>
                                <span className={pwHasUpper ? "text-success fw-semibold" : "text-muted"}>
                                  <FontAwesomeIcon
                                    icon={pwHasUpper ? faCheckCircle : faTimesCircle}
                                    className="me-2"
                                  />
                                  At least 1 uppercase letter (A-Z)
                                </span>
                                <span className={pwHasNumber ? "text-success fw-semibold" : "text-muted"}>
                                  <FontAwesomeIcon
                                    icon={pwHasNumber ? faCheckCircle : faTimesCircle}
                                    className="me-2"
                                  />
                                  At least 1 number (0-9)
                                </span>
                                <span className={pwMatches ? "text-success fw-semibold" : "text-muted"}>
                                  <FontAwesomeIcon
                                    icon={pwMatches ? faCheckCircle : faTimesCircle}
                                    className="me-2"
                                  />
                                  Passwords match
                                </span>
                              </div>
                            </div>

                            {/* Security Captcha Challenge */}
                            <div className="mb-4">
                              <label className="form-label fw-semibold small text-secondary">
                                Security Captcha Verification <span className="text-danger">*</span>
                              </label>
                              <div className="d-flex align-items-center gap-3 mb-2">
                                <div
                                  className="px-4 py-2 rounded text-center fw-bold user-select-none"
                                  style={{
                                    backgroundColor: "#e2e8f0",
                                    color: "#1B365D",
                                    fontSize: "1.4rem",
                                    letterSpacing: "5px",
                                    fontFamily: "monospace",
                                    textDecoration: "line-through",
                                    border: "1px dashed #94a3b8"
                                  }}
                                >
                                  {captchaCode}
                                </div>
                                <button
                                  type="button"
                                  onClick={generateCaptcha}
                                  className="btn btn-outline-secondary btn-sm"
                                  title="Regenerate Captcha"
                                >
                                  <FontAwesomeIcon icon={faSync} />
                                </button>
                              </div>
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Enter characters shown above"
                                value={captchaInput}
                                onChange={(e) => setCaptchaInput(e.target.value)}
                                required
                              />
                            </div>

                            {/* Submit Button */}
                            <button
                              type="submit"
                              disabled={!pwIsValid}
                              className="btn btn-primary w-100 py-2 fw-semibold"
                              style={{ backgroundColor: "var(--dcbl-steel-blue, #1B365D)" }}
                            >
                              Update Password
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* =========================================================
                    TAB 3: APPLICATIONS
                ========================================================= */}
                {activeTab === "applications" && (
                  <div>
                    <div className="card shadow-sm border-0 mb-4">
                      <div
                        className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2"
                        style={{ borderLeft: "4px solid #1B365D" }}
                      >
                        <FontAwesomeIcon icon={faFileAlt} className="text-primary" />
                        <h5 className="mb-0 fw-bold">My Admission Applications</h5>
                      </div>
                      <div className="card-body">
                        <div className="table-responsive">
                          <table className="table table-bordered align-middle mb-0">
                            <thead className="table-light">
                              <tr>
                                <th>Application / ARN</th>
                                <th>Programme</th>
                                <th>Exam Centre</th>
                                <th>Submission Status</th>
                                <th>Admit Card</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td className="fw-bold text-primary">{profile.arn}</td>
                                <td>Diploma in Bengali Language (DCBL)</td>
                                <td>{profile.exam_centre}</td>
                                <td>
                                  <span className="badge bg-success">
                                    <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
                                    Application Verified
                                  </span>
                                </td>
                                <td>
                                  <button
                                    onClick={handleDownloadAdmit}
                                    className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                                  >
                                    <FontAwesomeIcon icon={faDownload} />
                                    <span>Download Admit</span>
                                  </button>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* =========================================================
                    TAB 4: ACADEMICS
                ========================================================= */}
                {activeTab === "academics" && (
                  <div>
                    <div className="card shadow-sm border-0 mb-4">
                      <div
                        className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2"
                        style={{ borderLeft: "4px solid #1B365D" }}
                      >
                        <FontAwesomeIcon icon={faGraduationCap} className="text-primary" />
                        <h5 className="mb-0 fw-bold">Academic Resources & Curriculum</h5>
                      </div>
                      <div className="card-body">
                        <div className="row g-3">
                          
                          {/* Calendar */}
                          <div className="col-12 col-md-6 col-lg-3">
                            <div className="card h-100 border text-center p-3 shadow-sm hover-shadow">
                              <FontAwesomeIcon icon={faCalendarAlt} className="text-primary fs-2 mb-2" />
                              <h6 className="fw-bold">Academic Calendar</h6>
                              <p className="text-muted small mb-3">Schedule for Sessions 2025-2026</p>
                              <a
                                href="/academics/academic-calendar"
                                className="btn btn-sm btn-outline-primary mt-auto"
                              >
                                View Calendar
                              </a>
                            </div>
                          </div>

                          {/* Syllabus */}
                          <div className="col-12 col-md-6 col-lg-3">
                            <div className="card h-100 border text-center p-3 shadow-sm hover-shadow">
                              <FontAwesomeIcon icon={faBook} className="text-success fs-2 mb-2" />
                              <h6 className="fw-bold">Course Syllabus</h6>
                              <p className="text-muted small mb-3">Papers DCBL-101 to DCBL-104</p>
                              <a
                                href="/academics/syllabus"
                                className="btn btn-sm btn-outline-success mt-auto"
                              >
                                View Syllabus
                              </a>
                            </div>
                          </div>

                          {/* Textbooks */}
                          <div className="col-12 col-md-6 col-lg-3">
                            <div className="card h-100 border text-center p-3 shadow-sm hover-shadow">
                              <FontAwesomeIcon icon={faBook} className="text-warning fs-2 mb-2" />
                              <h6 className="fw-bold">Textbooks & SLM</h6>
                              <p className="text-muted small mb-3">Download Self-Learning Materials</p>
                              <a
                                href="/academics/study-materials"
                                className="btn btn-sm btn-outline-warning text-dark mt-auto"
                              >
                                Access SLM
                              </a>
                            </div>
                          </div>

                          {/* Kapalkundala Reference */}
                          <div className="col-12 col-md-6 col-lg-3">
                            <div className="card h-100 border text-center p-3 shadow-sm hover-shadow">
                              <FontAwesomeIcon icon={faBook} className="text-danger fs-2 mb-2" />
                              <h6 className="fw-bold">Kapalkundala Text</h6>
                              <p className="text-muted small mb-3">Special Literature Reference</p>
                              <a
                                href="/academics/study-materials/kapalkundala"
                                className="btn btn-sm btn-outline-danger mt-auto"
                              >
                                Read Text
                              </a>
                            </div>
                          </div>

                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* =========================================================
                    TAB 5: SEMESTER EXAMINATION FORM
                ========================================================= */}
                {activeTab === "sem_exam" && (
                  <div>
                    <div className="card shadow-sm border-0 mb-4">
                      <div
                        className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2"
                        style={{ borderLeft: "4px solid #1B365D" }}
                      >
                        <FontAwesomeIcon icon={faPenNib} className="text-primary" />
                        <h5 className="mb-0 fw-bold">Semester Examination Form Fill-Up</h5>
                      </div>
                      <div className="card-body p-4">
                        {semExamSubmitted ? (
                          <div className="alert alert-success text-center py-4">
                            <FontAwesomeIcon icon={faCheckCircle} className="fs-1 text-success mb-2" />
                            <h4>Examination Form Submitted!</h4>
                            <p className="mb-2">
                              Your semester examination form has been received with SBI Collect Ref:{" "}
                              <strong>{utrNumber}</strong>
                            </p>
                            <small className="text-muted">
                              Admit card will be released 7 days before the scheduled exam date.
                            </small>
                          </div>
                        ) : (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!utrNumber || !utrDate) {
                                alert("Please enter SBI Collect UTR and Payment Date.");
                                return;
                              }
                              setSemExamSubmitted(true);
                            }}
                          >
                            <div className="row g-3">
                              <div className="col-md-6">
                                <label className="form-label fw-semibold small">Candidate ARN</label>
                                <input type="text" className="form-control" value={profile.arn} disabled />
                              </div>
                              <div className="col-md-6">
                                <label className="form-label fw-semibold small">Candidate Name</label>
                                <input type="text" className="form-control" value={profile.name} disabled />
                              </div>
                              <div className="col-md-6">
                                <label className="form-label fw-semibold small">Exam Type</label>
                                <select
                                  className="form-select"
                                  value={examType}
                                  onChange={(e) => setExamType(e.target.value as "REGULAR" | "ARREARS")}
                                >
                                  <option value="REGULAR">Regular Candidate</option>
                                  <option value="ARREARS">Arrears / Repeat Candidate</option>
                                </select>
                              </div>
                              <div className="col-md-6">
                                <label className="form-label fw-semibold small">Examination Centre</label>
                                <select
                                  className="form-select"
                                  value={selectedCentre || profile.exam_centre}
                                  onChange={(e) => setSelectedCentre(e.target.value)}
                                >
                                  <option value="SILCHAR">SILCHAR (Radhamadhab College)</option>
                                  <option value="SRIBHUMI">SRIBHUMI (Rabindrasadan Girls&apos; College)</option>
                                  <option value="HAILAKANDI">HAILAKANDI (Srikishan Sarda College)</option>
                                </select>
                              </div>
                              <div className="col-md-6">
                                <label className="form-label fw-semibold small">SBI Collect Ref / UTR No *</label>
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="e.g. DUJ12345678"
                                  value={utrNumber}
                                  onChange={(e) => setUtrNumber(e.target.value)}
                                  required
                                />
                              </div>
                              <div className="col-md-6">
                                <label className="form-label fw-semibold small">Fee Payment Date *</label>
                                <input
                                  type="date"
                                  className="form-control"
                                  value={utrDate}
                                  onChange={(e) => setUtrDate(e.target.value)}
                                  required
                                />
                              </div>
                              <div className="col-12 mt-4">
                                <button
                                  type="submit"
                                  className="btn btn-primary px-4 py-2 fw-semibold"
                                  style={{ backgroundColor: "var(--dcbl-steel-blue, #1B365D)" }}
                                >
                                  Submit Examination Form
                                </button>
                              </div>
                            </div>
                          </form>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* =========================================================
                    TAB 6: SEMESTER RESULTS
                ========================================================= */}
                {activeTab === "sem_exam_results" && (
                  <div>
                    <div className="card shadow-sm border-0 mb-4">
                      <div
                        className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2"
                        style={{ borderLeft: "4px solid #1B365D" }}
                      >
                        <FontAwesomeIcon icon={faPoll} className="text-primary" />
                        <h5 className="mb-0 fw-bold">Semester Examination Results</h5>
                      </div>
                      <div className="card-body">
                        <div className="table-responsive">
                          <table className="table table-bordered text-center align-middle">
                            <thead className="table-light">
                              <tr>
                                <th>Paper Code</th>
                                <th>Subject Title</th>
                                <th>Full Marks</th>
                                <th>Pass Marks</th>
                                <th>Marks Obtained</th>
                                <th>Result</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td className="fw-bold">DCBL-101</td>
                                <td className="text-start">Bangla Sahityer Itihas (Prachin O Madhyayug)</td>
                                <td>100</td>
                                <td>30</td>
                                <td className="fw-bold">64</td>
                                <td><span className="badge bg-success">PASS</span></td>
                              </tr>
                              <tr>
                                <td className="fw-bold">DCBL-102</td>
                                <td className="text-start">Kabita O Natak</td>
                                <td>100</td>
                                <td>30</td>
                                <td className="fw-bold">58</td>
                                <td><span className="badge bg-success">PASS</span></td>
                              </tr>
                              <tr>
                                <td className="fw-bold">DCBL-103</td>
                                <td className="text-start">Katha Sahitya O Prabandha</td>
                                <td>100</td>
                                <td>30</td>
                                <td className="fw-bold">68</td>
                                <td><span className="badge bg-success">PASS</span></td>
                              </tr>
                              <tr>
                                <td className="fw-bold">DCBL-104</td>
                                <td className="text-start">Byakaran O Nirmiti</td>
                                <td>100</td>
                                <td>30</td>
                                <td className="fw-bold">72</td>
                                <td><span className="badge bg-success">PASS</span></td>
                              </tr>
                              <tr className="table-info fw-bold">
                                <td colSpan={2} className="text-end">Aggregate Total</td>
                                <td>400</td>
                                <td>120</td>
                                <td>262 / 400 (65.5%)</td>
                                <td><span className="badge bg-primary">FIRST DIVISION</span></td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* =========================================================
                    TAB 7: RESCRUTINY
                ========================================================= */}
                {activeTab === "rescrutiny" && (
                  <div>
                    <div className="card shadow-sm border-0 mb-4">
                      <div
                        className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2"
                        style={{ borderLeft: "4px solid #1B365D" }}
                      >
                        <FontAwesomeIcon icon={faSearch} className="text-primary" />
                        <h5 className="mb-0 fw-bold">Candidate Rescrutiny Panel</h5>
                      </div>
                      <div className="card-body p-4">
                        {rescrutinySubmitted ? (
                          <div className="alert alert-success text-center py-4">
                            <FontAwesomeIcon icon={faCheckCircle} className="fs-1 text-success mb-2" />
                            <h4>Rescrutiny Application Logged!</h4>
                            <p className="mb-2">
                              Your request for papers: <strong>{selectedPapers.join(", ")}</strong> has been
                              registered with UTR <strong>{rescrutinyUtr}</strong>.
                            </p>
                            <small className="text-muted">
                              Results will be published within 21 working days after committee review.
                            </small>
                          </div>
                        ) : (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (selectedPapers.length === 0) {
                                alert("Please select at least one paper for rescrutiny.");
                                return;
                              }
                              if (!rescrutinyUtr) {
                                alert("Please provide SBI Collect UTR number.");
                                return;
                              }
                              setRescrutinySubmitted(true);
                            }}
                          >
                            <p className="text-muted small">
                              Fee is ₹200 per paper. Please verify and pay through SBI Collect before submitting.
                            </p>
                            
                            <div className="mb-3">
                              <label className="form-label fw-semibold small">Candidate ARN</label>
                              <input type="text" className="form-control" value={profile.arn} disabled />
                            </div>

                            <div className="mb-3">
                              <label className="form-label fw-semibold small">Select Papers for Rescrutiny</label>
                              <div className="d-flex flex-column gap-2">
                                {["DCBL-101", "DCBL-102", "DCBL-103", "DCBL-104"].map((paper) => (
                                  <label key={paper} className="form-check d-flex align-items-center gap-2">
                                    <input
                                      type="checkbox"
                                      className="form-check-input"
                                      checked={selectedPapers.includes(paper)}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setSelectedPapers([...selectedPapers, paper]);
                                        } else {
                                          setSelectedPapers(selectedPapers.filter((p) => p !== paper));
                                        }
                                      }}
                                    />
                                    <span>{paper} (Fee: ₹200)</span>
                                  </label>
                                ))}
                              </div>
                            </div>

                            <div className="alert alert-light border py-2 px-3 small">
                              Total Scrutiny Fee Payable:{" "}
                              <strong>₹{selectedPapers.length * 200}</strong>
                            </div>

                            <div className="mb-3">
                              <label className="form-label fw-semibold small">SBI Collect Ref / UTR No *</label>
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Enter payment reference"
                                value={rescrutinyUtr}
                                onChange={(e) => setRescrutinyUtr(e.target.value)}
                                required
                              />
                            </div>

                            <button
                              type="submit"
                              className="btn btn-primary px-4 py-2 fw-semibold"
                              style={{ backgroundColor: "var(--dcbl-steel-blue, #1B365D)" }}
                            >
                              Submit Rescrutiny Application
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* =========================================================
                    TAB 8: CERTIFICATE & MSPC
                ========================================================= */}
                {activeTab === "certificate" && (
                  <div>
                    <div className="card shadow-sm border-0 mb-4">
                      <div
                        className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2"
                        style={{ borderLeft: "4px solid #1B365D" }}
                      >
                        <FontAwesomeIcon icon={faAward} className="text-primary" />
                        <h5 className="mb-0 fw-bold">Certificate & MSPC Hub</h5>
                      </div>
                      <div className="card-body">
                        {/* Subtabs */}
                        <ul className="nav nav-pills mb-4">
                          <li className="nav-item">
                            <button
                              className={`nav-link ${certSubTab === "eligibility" ? "active" : ""}`}
                              onClick={() => setCertSubTab("eligibility")}
                            >
                              Check Eligibility
                            </button>
                          </li>
                          <li className="nav-item">
                            <button
                              className={`nav-link ${certSubTab === "apply" ? "active" : ""}`}
                              onClick={() => setCertSubTab("apply")}
                            >
                              Apply Online
                            </button>
                          </li>
                          <li className="nav-item">
                            <button
                              className={`nav-link ${certSubTab === "status" ? "active" : ""}`}
                              onClick={() => setCertSubTab("status")}
                            >
                              Track Application
                            </button>
                          </li>
                        </ul>

                        {certSubTab === "eligibility" && (
                          <div className="p-3 bg-light rounded-3 border">
                            <h6 className="fw-bold mb-2">Eligibility Status: ELIGIBLE</h6>
                            <p className="small text-muted mb-0">
                              You have cleared all prescribed papers of the DCBL course. You are eligible to apply
                              for Marksheet-cum-Provisional Certificate (MSPC: ₹150) or Original Diploma Certificate (₹250).
                            </p>
                          </div>
                        )}

                        {certSubTab === "apply" && (
                          <div className="p-3">
                            <h6 className="fw-bold mb-3">Apply for Certificates</h6>
                            <div className="row g-3">
                              <div className="col-md-6">
                                <div className="card p-3 border shadow-sm">
                                  <h6 className="fw-bold">MSPC (Marksheet cum Provisional)</h6>
                                  <p className="small text-muted">Issued within 7 working days. Fee: ₹150</p>
                                  <button className="btn btn-sm btn-outline-primary mt-2">Apply for MSPC</button>
                                </div>
                              </div>
                              <div className="col-md-6">
                                <div className="card p-3 border shadow-sm">
                                  <h6 className="fw-bold">Original Diploma Certificate</h6>
                                  <p className="small text-muted">Conferred at annual convocation. Fee: ₹250</p>
                                  <button className="btn btn-sm btn-outline-primary mt-2">Apply for Diploma</button>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {certSubTab === "status" && (
                          <div className="p-3 bg-light rounded-3 border text-center">
                            <p className="mb-0 text-muted">No pending certificate applications recorded for ARN {profile.arn}.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* =========================================================
                    TAB 9: PRINT HUB
                ========================================================= */}
                {activeTab === "printhub" && (
                  <div>
                    <div className="card shadow-sm border-0 mb-4">
                      <div
                        className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2"
                        style={{ borderLeft: "4px solid #1B365D" }}
                      >
                        <FontAwesomeIcon icon={faPrint} className="text-primary" />
                        <h5 className="mb-0 fw-bold">Candidate Print Hub</h5>
                      </div>
                      <div className="card-body">
                        <p className="text-muted small mb-4">
                          Download official slips, admits, and mark sheets associated with your ARN: <strong>{profile.arn}</strong>.
                        </p>

                        <div className="row g-3">
                          {/* Admission Docs */}
                          <div className="col-md-6 col-lg-3">
                            <div className="card h-100 p-3 border text-center shadow-sm">
                              <FontAwesomeIcon icon={faIdCard} className="text-primary fs-2 mb-2" />
                              <h6 className="fw-bold">DAT Admit Card</h6>
                              <p className="small text-muted mb-3">Entrance test admit slip</p>
                              <button
                                onClick={handleDownloadAdmit}
                                className="btn btn-sm btn-primary mt-auto"
                              >
                                Print Admit
                              </button>
                            </div>
                          </div>

                          {/* Admission Registration Receipt */}
                          <div className="col-md-6 col-lg-3">
                            <div className="card h-100 p-3 border text-center shadow-sm">
                              <FontAwesomeIcon icon={faFileAlt} className="text-success fs-2 mb-2" />
                              <h6 className="fw-bold">Admission Summary</h6>
                              <p className="small text-muted mb-3">Registration & fee record</p>
                              <button
                                onClick={() => window.print()}
                                className="btn btn-sm btn-outline-success mt-auto"
                              >
                                Print Summary
                              </button>
                            </div>
                          </div>

                          {/* Provisional Mark Sheet */}
                          <div className="col-md-6 col-lg-3">
                            <div className="card h-100 p-3 border text-center shadow-sm">
                              <FontAwesomeIcon icon={faAward} className="text-warning fs-2 mb-2" />
                              <h6 className="fw-bold">Provisional Results</h6>
                              <p className="small text-muted mb-3">Latest semester score card</p>
                              <button
                                onClick={() => {
                                  setActiveTab("sem_exam_results");
                                  setTimeout(() => window.print(), 300);
                                }}
                                className="btn btn-sm btn-outline-warning text-dark mt-auto"
                              >
                                Print Mark Sheet
                              </button>
                            </div>
                          </div>

                          {/* User Manual */}
                          <div className="col-md-6 col-lg-3">
                            <div className="card h-100 p-3 border text-center shadow-sm">
                              <FontAwesomeIcon icon={faBook} className="text-secondary fs-2 mb-2" />
                              <h6 className="fw-bold">User Manual</h6>
                              <p className="small text-muted mb-3">Portal candidate guidelines</p>
                              <a
                                href="/helpdesk/user-manual"
                                target="_blank"
                                className="btn btn-sm btn-outline-secondary mt-auto"
                              >
                                View Manual
                              </a>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </main>

        </div>
      </div>

      {/* =========================================================================
          FOOTER (Steel Blue with Organization Credentials)
      ========================================================================= */}
      <footer
        className="text-white text-center py-3 mt-auto"
        style={{
          backgroundColor: "var(--dcbl-steel-blue, #1B365D)",
          fontSize: "0.85rem",
          borderTop: "1px solid rgba(255,255,255,0.1)"
        }}
      >
        <div className="container">
          <p className="mb-1 fw-bold">
            Distance Education Centre | Barak Upatyaka Banga Sahitya O Sanskriti Sammelan
          </p>
          <p className="mb-0 text-white-50 small">
            Banga Bhawan, Silchar - 788001, Cachar, Assam | Central Help Desk: 70028 54548 (11 AM - 3 PM, Working Days)
          </p>
        </div>
      </footer>

    </div>
  );
}