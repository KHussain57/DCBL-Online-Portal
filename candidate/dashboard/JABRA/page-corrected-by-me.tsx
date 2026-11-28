"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faClipboardList,
  faBookOpen,
  faFileAlt,
  faGraduationCap,
  faSearch,
  faCertificate,
  faPrint,
  faSignOutAlt,
  faDownload,
  faClock,
  faCheckCircle,
  faTimesCircle,
  faExclamationTriangle,
  faLock,
  faKey,
  faSync,
  faEye,
  faEyeSlash,
  faTimes,
  faSpinner,
  faCalendarAlt,
  faBook,
  faClipboardCheck,
  faInfoCircle,
  faArrowRight,
  faArrowLeft,
  faHeadset,
  faSquareCaretDown,
  faCalendarDays,
  faBars
} from "@fortawesome/free-solid-svg-icons";
import CandidateRescrutinyPanel from "@/components/candidate-rescrutiny-panel";

function formatUniversalDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const dateObj = typeof d === "string" ? new Date(d) : d;
  if (isNaN(dateObj.getTime())) {
    return String(d);
  }
  const day = String(dateObj.getDate()).padStart(2, "0");
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const month = monthNames[dateObj.getMonth()];
  const year = dateObj.getFullYear();
  return `${day} ${month} ${year}`;
}

const parseBengaliStrict = (val: any): string | null => {
  if (val === undefined || val === null) return null;
  if (val === true) return "YES";
  if (val === false) return "NO";
  const s = String(val).replace(/["']/g, "").trim().toUpperCase();
  if (s === "YES" || s === "Y" || s === "TRUE" || s === "1") return "YES";
  if (s === "NO" || s === "N" || s === "FALSE" || s === "0") return "NO";
  return null;
};

const getCandidatePortalValue = (source: any, keys: string[]): any => {
  if (!source || typeof source !== "object") return undefined;
  for (const k of keys) {
    if (source[k] !== undefined && source[k] !== null && source[k] !== "") {
      return source[k];
    }
  }
  return undefined;
};

interface UserState {
  name?: string;
  fullName?: string;
  mobile?: string;
  phone?: string;
  email?: string;
  arn?: string;
  dob?: string;
  mother?: string;
  motherName?: string;
  father?: string;
  fatherName?: string;
  hslc?: string;
  hslcPassingYear?: string;
  bengali?: string;
  studiedBengali?: string;
  studiedBengaliInClass10?: boolean;
  bengaliIn10th?: string;
  district?: string;
  permanentDistrict?: string;
  state?: string;
  permanentState?: string;
  centre?: string;
  examCentre?: string;
  venue?: string;
  examVenue?: string;
  classRollNumber?: string;
  roll?: string;
  session?: string;
  batch?: string;
  status?: string;
  accountStatus?: string;
}

export default function CandidateDashboard() {
  const router = useRouter();
  const mainRef = useRef<HTMLDivElement>(null);

  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [accountStatus, setAccountStatus] = useState<"PENDING" | "ADMITTED">("PENDING");
  const [user, setUser] = useState<UserState>({});
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [student, setStudent] = useState<any>(null);
  const [hasRegistration, setHasRegistration] = useState<boolean>(true);
  const [hasSemExam, setHasSemExam] = useState<boolean>(false);
  const [semExamApp, setSemExamApp] = useState<any>(null);
  const [checkingDat, setCheckingDat] = useState<boolean>(false);
  const [datResult, setDatResult] = useState<any>({ published: false, found: false });

  // Password Change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showPasswordUI, setShowPasswordUI] = useState(false);
  const [showConfirmPasswordUI, setShowConfirmPasswordUI] = useState(false);
  const [captchaText, setCaptchaText] = useState("A7K9M");
  const [userCaptcha, setUserCaptcha] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Sem Exam Form states
  const [rollNumberInput, setRollNumberInput] = useState("");
  const [rollLookupLoading, setRollLookupLoading] = useState(false);
  const [rollLookupError, setRollLookupError] = useState("");
  const [ownershipDenied, setOwnershipDenied] = useState(false);
  const [examStep, setExamStep] = useState(1);
  const [examType, setExamType] = useState<"REGULAR" | "ARREARS" | "BOTH">("REGULAR");
  const [arrearsPapers, setArrearsPapers] = useState<string[]>([]);
  const [examCentreRegular, setExamCentreRegular] = useState("SILCHAR");
  const [paymentUtr, setPaymentUtr] = useState("");
  const [payDay, setPayDay] = useState("");
  const [payMonth, setPayMonth] = useState("");
  const [payYear, setPayYear] = useState("");
  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Certificate Module states
  const [certificateSubTab, setCertificateSubTab] = useState<"check" | "apply" | "status">("check");
  const [classRollInput, setClassRollInput] = useState("");
  const [eligibilityChecking, setEligibilityChecking] = useState(false);
  const [eligibilityError, setEligibilityError] = useState("");
  const [eligibilityResult, setEligibilityResult] = useState<any>(null);
  const [targetCertType, setTargetCertType] = useState<"MSPC" | "DIPLOMA">("MSPC");
  const [certPaymentUtr, setCertPaymentUtr] = useState("");
  const [certPayDay, setCertPayDay] = useState("");
  const [certPayMonth, setCertPayMonth] = useState("");
  const [certPayYear, setCertPayYear] = useState("");
  const [certDeclChecked, setCertDeclChecked] = useState(false);
  const [certSubmitting, setCertSubmitting] = useState(false);

  // Print Hub states
  const [selectedExamApp, setSelectedExamApp] = useState("1");
  const [selectedExamAdmit, setSelectedExamAdmit] = useState("1");
  const [selectedExamMark, setSelectedExamMark] = useState("1");
  const [selectedExamRecheckPMS, setSelectedExamRecheckPMS] = useState("1");

  // Live Clock & User Setup
  useEffect(() => {
    setIsMounted(true);
    const updateTime = () => {
      const now = new Date();
      const datePart = formatUniversalDate(now);
      const timePart = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
      setCurrentTime(`${datePart} | ${timePart}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const refreshCaptcha = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let gen = "";
    for (let i = 0; i < 5; i++) {
      gen += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaText(gen);
    setUserCaptcha("");
    setCaptchaError("");
  };

  useEffect(() => {
    refreshCaptcha();
    if (typeof window !== "undefined") {
      const rawUser = localStorage.getItem("dcbl_user");
      if (rawUser) {
        try {
          const parsed = JSON.parse(rawUser);
          setUser(parsed);
          const candIdent = parsed.mobile || parsed.phone || parsed.arn || "";
          if (candIdent) {
            fetch(`/api/candidate/profile?mobile=${encodeURIComponent(candIdent)}`)
              .then((res) => res.json())
              .then((d) => {
                if (d && d.profile) {
                  const p = d.profile;
                  setUser((prev) => ({
                    ...prev,
                    ...p,
                    bengali: p.bengali,
                    studiedBengali: p.bengali,
                    studiedBengaliInClass10: p.bengali === "YES",
                  }));
                }
              })
              .catch(() => {});
          }
        } catch {}
      }
    }
  }, []);

  const resolveCandidateBengali = (): string => {
    const uBengali =
      parseBengaliStrict(user?.bengali) ??
      parseBengaliStrict(user?.studiedBengali) ??
      parseBengaliStrict(user?.studiedBengaliInClass10) ??
      parseBengaliStrict(user?.bengaliIn10th);
    if (uBengali !== null) return uBengali;

    if (registrations && registrations.length > 0) {
      const reg = registrations[0];
      const rBengali =
        parseBengaliStrict(reg?.bengali) ??
        parseBengaliStrict(reg?.studiedBengaliInClass10) ??
        parseBengaliStrict(reg?.studiedBengali);
      if (rBengali !== null) return rBengali;
    }

    if (student) {
      const sBengali =
        parseBengaliStrict(student?.bengali) ??
        parseBengaliStrict(student?.studiedBengaliInClass10);
      if (sBengali !== null) return sBengali;
    }

    const portalVal = getCandidatePortalValue(user, [
      "bengali",
      "studiedBengali",
      "studiedBengaliInClass10",
      "bengaliIn10th",
    ]);
    const pBengali = parseBengaliStrict(portalVal);
    if (pBengali !== null) return pBengali;

    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem("dcbl_user");
        if (raw) {
          const parsed = JSON.parse(raw);
          const lVal =
            parseBengaliStrict(parsed?.bengali) ??
            parseBengaliStrict(parsed?.studiedBengaliInClass10) ??
            parseBengaliStrict(parsed?.studiedBengali);
          if (lVal !== null) return lVal;
        }
      } catch {}
    }

    return "NO";
  };

  const candidateBengali = resolveCandidateBengali();
  const bengaliStatus = candidateBengali;

  const candidateName = user.name || user.fullName || "MONIKA DEY";
  const candidateArn = user.arn || "DCBL25-0101";
  const candidateMobile = user.mobile || user.phone || "8638985099";
  const candidateEmail = user.email || "candidate@barakbanga.in";
  const candidateDob = formatUniversalDate(user.dob || "2002-08-14");
  const candidateMother = user.mother || user.motherName || "Moutusi Deb";
  const candidateFather = user.father || user.fatherName || "Debabrata Deb";
  const candidateHslc = user.hslc || user.hslcPassingYear || "2018";
  const candidateDistrict = user.district || user.permanentDistrict || "Cachar";
  const candidateState = user.state || user.permanentState || "Assam";
  const candidateCentre = user.centre || user.examCentre || "Silchar";
  const candidateVenue = user.venue || user.examVenue || "Banga Bhawan, Club Road, Silchar - 788001";
  const candidateSession = user.session || "2025-2026";
  const candidateBatch = user.batch || "Batch 9 (DAT25)";
  const effectiveRoll = user.classRollNumber || user.roll || "";

  const pageTitleMap: Record<string, string> = {
    dashboard: "Candidate Dashboard",
    admission_form: "Online Admission Application",
    my_profile: "My Profile & Registration Record",
    applications: "Admission Registration Applications",
    academics: "Academic Resources & Materials",
    sem_exam: "Semester Examination Application",
    sem_exam_results: "Semester Examination Results",
    rescrutiny: "Re-scrutiny / Re-checking Module",
    certificate: "Certificate Application Module",
    printhub: "Print Hub Dashboard",
  };
  const pageTitle = pageTitleMap[activeTab] || "Candidate Dashboard";
  const examName = "DAT-25 (Academic Session 2025–2026)";
  const cleanMainExamTitle = "DCBL 1st & 2nd Semester Examinations";
  const isArrearsBatchOnly = false;

  const navMenuItems = [
    { id: "dashboard", label: "Dashboard", icon: faClipboardList },
    { id: "my_profile", label: "My Profile", icon: faUser },
    { id: "applications", label: "Admission Registration", icon: faFileAlt },
    { id: "academics", label: "Academics", icon: faBookOpen },
    { id: "sem_exam", label: "Semester Examinations", icon: faClipboardCheck },
    { id: "sem_exam_results", label: "Semester Results", icon: faGraduationCap },
    { id: "rescrutiny", label: "Re-scrutiny Module", icon: faSearch },
    { id: "certificate", label: "Certificates", icon: faCertificate },
    { id: "printhub", label: "Print Hub", icon: faPrint },
  ];

  const passValidation = {
    minLength: newPassword.length >= 8,
    hasLowercase: /[a-z]/.test(newPassword),
    hasUppercase: /[A-Z]/.test(newPassword),
    hasNumber: /[0-9]/.test(newPassword),
    isValid:
      newPassword.length >= 8 &&
      /[a-z]/.test(newPassword) &&
      /[A-Z]/.test(newPassword) &&
      /[0-9]/.test(newPassword) &&
      newPassword === confirmPassword,
  };

  const isCertFormValid =
    certPaymentUtr.trim().length > 0 &&
    certPayDay.trim().length > 0 &&
    certPayMonth.trim().length > 0 &&
    certPayYear.trim().length === 4 &&
    certDeclChecked;

  const totalCalculatedFee = examType === "REGULAR" ? 600 : examType === "BOTH" ? 1000 : arrearsPapers.length * 200 || 400;
  const isReadyForReview = paymentUtr.trim().length > 0 && payDay.trim().length > 0 && payMonth.trim().length > 0 && payYear.trim().length === 4 && declarationChecked;

  const logout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("dcbl_user");
      localStorage.removeItem("dcbl_auth_token");
    }
    router.push("/candidate/login");
  };

  const showToast = (msg: string, type: string) => {
    alert(msg);
  };

  const handleDownloadPhase1Admit = (reg?: any) => {
    window.open("/candidate/documents/dat-admit-card", "_blank");
  };

  const handleDownloadSemAdmit = (type: string) => {
    window.open(`/candidate/documents/sem-admit-card?type=${type}`, "_blank");
  };

  const openRegistrationForm = () => {
    setActiveTab("admission_form");
  };

  const openExaminationForm = () => {
    setActiveTab("sem_exam");
  };

  const regNoOf = (r: any) => r?.arn || candidateArn;

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (userCaptcha.trim().toUpperCase() !== captchaText.toUpperCase()) {
      setCaptchaError("Security verification text does not match.");
      return;
    }
    setPasswordLoading(true);
    setTimeout(() => {
      setPasswordLoading(false);
      showToast("Password updated successfully!", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setUserCaptcha("");
      refreshCaptcha();
    }, 1000);
  };

  const handleFetchStudentByRoll = () => {
    if (!rollNumberInput.trim()) return;
    setRollLookupLoading(true);
    setRollLookupError("");
    setTimeout(() => {
      setRollLookupLoading(false);
      setStudent({
        fullName: candidateName,
        classRollNumber: rollNumberInput.trim(),
        centre: "SILCHAR",
      });
    }, 800);
  };

  const handleResetRollLookup = () => {
    setStudent(null);
    setRollNumberInput("");
  };

  const handleProceedToReview = (e: React.FormEvent) => {
    e.preventDefault();
    setExamStep(2);
  };

  const handleSubmitExamForm = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSemExamApp({
        examType,
        examCentre: examCentreRegular,
        paymentUtr,
        paymentDate: `${payDay}/${payMonth}/${payYear}`,
      });
      setHasSemExam(true);
      setExamStep(3);
      showToast("Examination Application submitted successfully!", "success");
    }, 1000);
  };

  const handleToggleArrearsPaper = (paper: string) => {
    setArrearsPapers((prev) =>
      prev.includes(paper) ? prev.filter((p) => p !== paper) : [...prev, paper]
    );
  };

  const handleCheckEligibility = () => {
    if (!classRollInput.trim()) return;
    setEligibilityChecking(true);
    setEligibilityError("");
    setTimeout(() => {
      setEligibilityChecking(false);
      setEligibilityResult({
        mspc: {
          isEligible: true,
          eligibilityData: { yearOfPassing: "2024", grade: "A" },
          alreadyIssued: false,
          hasApplied: false,
        },
        diploma: {
          isEligible: true,
          eligibilityData: { yearOfPassing: "2024", grade: "A" },
          alreadyIssued: false,
          hasApplied: false,
        },
      });
    }, 800);
  };

  const handleSubmitCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    setCertSubmitting(true);
    setTimeout(() => {
      setCertSubmitting(false);
      showToast("Certificate Application submitted successfully!", "success");
      setCertificateSubTab("status");
    }, 1000);
  };

  const renderLockedMessage = () => (
    <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
      <div className="alert alert-warning rounded-0 border-0 mb-0 d-flex align-items-center gap-3 p-3">
        <FontAwesomeIcon icon={faLock} className="fs-3 text-warning" />
        <div>
          <h6 className="fw-bold mb-1">Module Locked (Pending Official Admission)</h6>
          <p className="small mb-0">
            This module is strictly available for candidates with confirmed admission and an official Class Roll Number.
          </p>
        </div>
      </div>
    </div>
  );

  const renderSemResults = (customClass?: string) => (
    <div className={`card border-0 shadow-sm rounded-0 mb-4 bg-white ${customClass || ""}`}>
      <div className="card-body p-4">
        <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
          <div className="text-success"><FontAwesomeIcon icon={faGraduationCap} style={{ fontSize: "24px" }} /></div>
          <h5 className="fw-bold text-dark mb-0"> DCBL Examination Results</h5>
        </div>
        <p className="small text-muted mb-3">View and download your official semester examination marksheet and performance transcript.</p>
        <div className="alert alert-secondary rounded-0 py-2 small mb-0 border-0">
          <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
          Examination results for the current session will be published following official evaluation.
        </div>
      </div>
    </div>
  );

  const ReviewRow = ({ label, value }: { label: string; value: any }) => (
    <div className="row py-1 border-bottom">
      <div className="col-sm-5 text-muted small">{label}:</div>
      <div className="col-sm-7 fw-bold small text-dark">{value || "—"}</div>
    </div>
  );

  return (
    <div className="min-vh-100 d-flex flex-column bg-light" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
    
   
      {/* 1. TOP BAR */}
      <div className="text-white small py-2 px-3 d-flex justify-content-center justify-content-md-between align-items-center flex-wrap gap-2 text-center shadow-sm" style={{ backgroundColor: "var(--dcbl-steel-blue)", zIndex: 1030 }}>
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

      {/* 2. STICKY HEADER */}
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
            <Image src="/brand-name-dcbl-portal.png" alt="DCBL Online Portal" width={375} height={75} priority className="header-brand-logo" />
          </Link>
        </div>
      </header>

      {/* 3. MAIN PORTAL BODY */}
      <div className="d-flex flex-grow-1 overflow-hidden position-relative">
        {mobileMenuOpen && (
          <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-md-none" onClick={() => setMobileMenuOpen(false)} style={{ zIndex: 1040 }} />
        )}
        
        {/* SIDEBAR NAVIGATION */}
        <aside 
          className={`bg-black text-white d-flex flex-column justify-content-between flex-shrink-1-0 ${mobileMenuOpen ? 'position-absolute h-100 start-0' : 'd-none d-md-flex'}`} 
          style={{ width: "260px", zIndex: 1041 }}
        >
          <div className="p-3">
            <div className="d-flex align-items-center justify-content-between mb-4 d-md-none">
              <span className="fw-bold">Menu</span>
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="btn btn-sm text-white"><FontAwesomeIcon icon={faTimes} /></button>
            </div>
            <nav className="d-flex flex-column gap-2">
              {menuItems.map((item) => {
                const isItemActive = item.id === activeTab || (item.id === "applications" && activeTab === "admission_form");
                return (
                  <button 
                    key={item.id} 
                    type="button"
                    onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); mainRef.current?.scrollTo({ top: 0, behavior: "smooth" }); }} 
                    aria-current={isItemActive ? "true" : undefined}
                    title={item.title}
                    className={`btn text-start d-flex align-items-center gap-3 rounded-0 px-3 py-3 border-0 ${isItemActive ? "bg-white text-black fw-bold shadow-sm" : "bg-transparent text-white"}`}
                    style={{ transition: 'background-color 0.2s' }}
                  >
                    <FontAwesomeIcon icon={item.icon} style={{ width: "20px" }} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="p-4 border-top border-secondary">
            <div className="text-truncate fw-bold mb-1">{user.name || "Account Holder"}</div>
            <div className="small text-white-50 mb-3">{user.mobile || "Mobile Number"}</div>
            <button type="button" onClick={logout} className="text-white btn btn-sm btn-outline-light w-100 fw-bold">
              <FontAwesomeIcon icon={faSignOutAlt} className="me-1" /> Logout
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main ref={mainRef} className="d-flex flex-column flex-grow-1 overflow-auto bg-light">
          
          <div className="d-flex justify-content-between align-items-center p-3 text-white shadow-sm flex-wrap gap-2" style={{ backgroundColor: "var(--dcbl-steel-blue)" }}>
            <h4 className="mb-0 fw-bold">{pageTitle}</h4>
            
            {/* Status Switcher (Demo / Testing) */}
            <div className="d-flex align-items-center gap-2 bg-light p-1 rounded-pill border ms-auto me-3">
              <small className="text-muted ms-2 fw-semibold" style={{ fontSize: "0.75rem" }}>Demo View:</small>
              <button
                className={`btn btn-sm rounded-pill px-2 py-0 ${accountStatus === "PENDING" ? "btn-warning text-dark fw-bold" : "btn-light text-muted"}`}
                onClick={() => setAccountStatus("PENDING")}
                style={{ fontSize: "0.75rem" }}
              >
                Pending
              </button>
              <button
                className={`btn btn-sm rounded-pill px-2 py-0 ${accountStatus === "ADMITTED" ? "btn-success text-white fw-bold" : "btn-light text-muted"}`}
                onClick={() => setAccountStatus("ADMITTED")}
                style={{ fontSize: "0.75rem" }}
              >
                Admitted
              </button>
            </div>
            <div className="text-end small">
              <div className="fw-bold text-truncate" style={{ maxWidth: '150px' }}>{user.name || "Account Holder"}</div>
              <div className="text-white-50">{user.mobile || "Mobile Number"}</div>
              <button type="button" onClick={logout} className="btn btn-link text-white p-0 small text-decoration-none">Logout</button>
            </div>
          </div>

          <div className="p-3 p-md-4 d-flex justify-content-center">
            <div className="w-100" style={{ maxWidth: "860px" }}>
              
              {/* TAB 1: DASHBOARD */}
              {activeTab === "dashboard" && (
                <>
                  <div className="card border-0 shadow-sm rounded-0 mb-4">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
                        <div className="text-primary"><FontAwesomeIcon icon={faClipboardList} style={{ fontSize: "24px" }} /></div>
                        <h5 className="fw-bold text-dark mb-0"> DCBL Admission</h5>
                      </div>
                      <p className="small fw-semibold text-dark mb-2">Registration for Admission to DCBL Programme</p>
                      {hasRegistration ? (
                        <span className="badge bg-light text-secondary border px-3 py-2 rounded-pill mb-2">
                          <FontAwesomeIcon icon={faLock} className="me-1" /> Registration Form Submitted (Locked)
                        </span>
                      ) : (
                        <button type="button" onClick={openRegistrationForm} className="btn btn-link fw-bold text-dark p-0 mb-2 text-start text-decoration-none fs-6">
                          Registration Form <FontAwesomeIcon icon={faArrowRight} className="text-primary ms-1 small" />
                        </button>
                      )}
                      
                      <div className="pt-2 border-top mt-2">
                        {hasRegistration ? (
                          <div className="d-flex align-items-center gap-2">
                            <button type="button" onClick={() => handleDownloadPhase1Admit(registrations[0])} className="btn btn-success btn-sm fw-bold px-3 py-2 rounded-0">
                              <FontAwesomeIcon icon={faDownload} className="me-1" /> Download Admit Card
                            </button>
                            <small className="text-muted d-none d-sm-block">Admit Card of {examName}</small>
                          </div>
                        ) : (
                          <small className="text-muted fst-italic">Admit Card will be available immediately after submitting the Registration Form.</small>
                        )}
                      </div>
                      {hasRegistration && !checkingDat && (
                        <div className="pt-3 mt-3 border-top">
                          <h6 className="fw-bold text-dark mb-2">Admission Test (DAT) Result</h6>
                          {!datResult?.published ? (
                            <div className="alert alert-secondary rounded-0 py-2 small mb-0 border-0">
                              <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
                              Admission Test results have not been published yet.
                            </div>
                          ) : !datResult?.found ? (
                            <div className="alert alert-warning rounded-0 py-2 small mb-0 border-0">
                              <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                              No DAT result record found for your registration number.
                            </div>
                          ) : datResult?.resultStatus?.toUpperCase() === "SELECTED" ? (
                            <div className="alert alert-success rounded-0 mb-0 border-0">
                              <h6 className="fw-bold mb-1"><FontAwesomeIcon icon={faCheckCircle} className="me-2" />Congratulations, SELECTED!</h6>
                              <p className="small mb-2">Please proceed to fill up the Online Admission Form to complete your admission process.</p>
                              <button type="button" onClick={() => setActiveTab('admission_form')} className="btn btn-success btn-sm fw-bold rounded-0 px-3 py-2">
                                Admission Form <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                              </button>
                            </div>
                          ) : (
                            <div className="alert alert-danger rounded-0 mb-0 border-0 py-2">
                              <h6 className="fw-bold mb-0"><FontAwesomeIcon icon={faTimes} className="me-2" />NOT SELECTED.</h6>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
   
                  <div className="card border-0 shadow-sm rounded-0 mb-4">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
                        <div className="text-info"><FontAwesomeIcon icon={faBook} style={{ fontSize: "24px" }} /></div>
                        <h5 className="fw-bold text-dark mb-0"> DCBL Academics</h5>
                      </div>
                      <p className="small fw-normal text-muted mb-3">
                        Each item in this section is linked to its corresponding resource page on <i>barakbanga.in</i>, the official Samiti portal.
                      </p>
                      <div className="row g-2 mt-1">
                        {[
                          { name: "Academic Calendar", url: "https://barakbanga.in/dcbl-calendar.html", icon: faCalendarAlt },
                          { name: "Syllabus", url: "https://barakbanga.in/dcbl-syllabus.html", icon: faBookOpen },
                          { name: "Textbooks", url: "https://barakbanga.in/dcbl-textbooks.html", icon: faBook },
                          { name: "Kapalkundala (Novel)", url: "https://barakbanga.in/dcbl-kk.html", icon: faBookOpen },
                          { name: "Assignments", url: "https://barakbanga.in/dcbl-assignments.html", icon: faClipboardCheck },
                          { name: "Academic Project", url: "https://barakbanga.in/dcbl-project.html", icon: faFileAlt },
                          { name: "Previous Questions", url: "https://barakbanga.in/calendar.html", icon: faFileAlt },                      
                          { name: "Notice Board", url: "https://barakbanga.in/dcbl-notices.html", icon: faInfoCircle },
                        ].map(link => (
                          <div className="col-sm-4 col-md-4 col-lg-3" key={link.name}>
                            <a href={link.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary w-100 d-flex align-items-center gap-2 text-start p-2 shadow-sm rounded-0">
                              <FontAwesomeIcon icon={link.icon} className="text-primary" />
                              <span className="small fw-bold text-dark" style={{ fontSize: "11px" }}>{link.name}</span>
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="card border-0 shadow-sm rounded-0 mb-4">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
                        <div className="text-warning"><FontAwesomeIcon icon={faFileAlt} style={{ fontSize: "24px" }} /></div>
                        <h5 className="fw-bold text-dark mb-0"> DCBL Examinations</h5>
                      </div>
                      <p className="small fw-semibold text-dark mb-1">Application for DCBL Semester Examination(s)</p>
                      <p className="small text-danger mb-2">(Only candidates with a valid Class Roll Number can apply)</p>
                      {hasSemExam ? (
                        <span className="badge bg-light text-secondary border px-3 py-2 rounded-pill mb-2">
                          <FontAwesomeIcon icon={faLock} className="me-1" /> Examination Form Submitted (Locked)
                        </span>
                      ) : (
                        <button type="button" onClick={openExaminationForm} className="btn btn-link fw-bold text-dark p-0 mb-2 text-start text-decoration-none fs-6">
                          Examination Form <FontAwesomeIcon icon={faArrowRight} className="text-success ms-1 small" />
                        </button>
                      )}
                      <div className="pt-2 border-top mt-2">
                        {semExamApp ? (
                          <div className="d-flex flex-wrap gap-2">
                            {(semExamApp.examType === "REGULAR" || semExamApp.examType === "BOTH") && (
                              <button type="button" onClick={() => handleDownloadSemAdmit("REGULAR")} className="btn btn-primary btn-sm fw-bold px-3 py-2 rounded-0">
                                <FontAwesomeIcon icon={faDownload} className="me-1" /> Download Regular Admit Card
                              </button>
                            )}
                            {(semExamApp.examType === "ARREARS" || semExamApp.examType === "BOTH") && (
                              <>
                                <button type="button" onClick={() => handleDownloadSemAdmit("ARREARS_1")} className="btn btn-sm fw-bold px-3 py-2 text-white rounded-0" style={{ backgroundColor: "#7e22ce" }}>
                                  <FontAwesomeIcon icon={faDownload} className="me-1" /> Download 1st Sem Arrears Admit Card
                                </button>
                                <button type="button" onClick={() => handleDownloadSemAdmit("ARREARS_2")} className="btn btn-sm fw-bold px-3 py-2 text-white rounded-0" style={{ backgroundColor: "#7e22ce" }}>
                                  <FontAwesomeIcon icon={faDownload} className="me-1" /> Download 2nd Sem Arrears Admit Card
                                </button>
                              </>
                            )}
                          </div>
                        ) : (
                          <small className="text-muted fst-italic">Admit Card(s) will be available immediately after submitting the Examination Form.</small>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {renderSemResults("sem-exam-results")}
                  <div className="card border-0 shadow-sm rounded-0 mb-4">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
                        <div className="text-warning" style={{ color: "#ffd700" }}><FontAwesomeIcon icon={faCertificate} style={{ fontSize: "24px" }} /></div>
                        <h5 className="fw-bold text-dark mb-0"> DCBL Certificates</h5>
                      </div>
                      <p className="small fw-semibold text-dark mb-2">Application for Mark Sheet (MSPC) and Diploma Certificates</p>
                      <div className="d-flex flex-wrap gap-3">
                        <button 
                          type="button" 
                          onClick={() => { setActiveTab("certificate"); setCertificateSubTab("check"); }} 
                          className="btn btn-link fw-bold text-dark p-0 fs-6 text-decoration-none"
                        >
                          Certificate Module Dashboard &rarr;
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* TAB 2: ADMISSION FORM */}
              {activeTab === "admission_form" && (
                <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                  <h5 className="fw-bold text-dark border-bottom pb-2 mb-3">
                    <FontAwesomeIcon icon={faClipboardCheck} className="text-success me-2" /> Online Admission Application
                  </h5>
                  <p className="text-muted small">
                    The online admission application form is accessible here for selected candidates.
                  </p>
                  <button type="button" onClick={() => setActiveTab("applications")} className="btn btn-outline-secondary btn-sm mt-3 rounded-0">
                    <FontAwesomeIcon icon={faArrowLeft} className="me-2" /> Back to DCBL Admission
                  </button>
                </div>
              )}

              {/* TAB 3: MY PROFILE (PERSONAL PARTICULARS & REGISTRATION RECORD) */}
              {activeTab === "my_profile" && (
                <div className="d-flex flex-column gap-4">
                  
                  {/* ACCOUNT STATUS BANNER 
                  {accountStatus === "PENDING" ? (
                    <div className="alert alert-warning bg-warning-subtle border-warning border-opacity-50 rounded-3 p-3 shadow-sm">
                      <div className="d-flex align-items-start gap-3">
                        <div className="bg-warning text-dark rounded-circle p-2 d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                          <FontAwesomeIcon icon={faClock} className="fs-5" />
                        </div>
                        <div>
                          <h6 className="fw-bold text-dark mb-1">Admission Registration Verified (DAT25)</h6>
                          <p className="mb-0 text-dark small">
                            Your portal account is active for <strong>Academic Session {candidateSession} ({candidateBatch})</strong>. Your official Class Roll Number (CRN) will be automatically linked after term commencement.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="alert alert-success bg-success-subtle border-success border-opacity-50 rounded-3 p-3 shadow-sm">
                      <div className="d-flex align-items-start gap-3">
                        <div className="bg-success text-white rounded-circle p-2 d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                          <FontAwesomeIcon icon={faCheckCircle} className="fs-5" />
                        </div>
                        <div>
                          <h6 className="fw-bold text-success mb-1">Official Admission Verified</h6>
                          <p className="mb-0 text-dark small">
                            Your profile is linked to Class Roll Number <strong>{effectiveRoll || "10001"}</strong> for Academic Session <strong>{candidateSession}</strong>. You can now access all examination records and document downloads.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
*/}



{/* ADMISSION REGISTRATION RECORD CARD */}
<div className="card border-0 shadow-sm rounded-0 bg-white p-4">
<div className="row g-3 bg-light rounded-0 mb-1 py-2 align-items-center">
  <h5 className="col-12 col-md-7 fw-bold text-dark text-start border-bottom pb-2 mb-2 mb-md-0">
    <FontAwesomeIcon icon={faClipboardList } className="text-primary me-2" /> Record of Registration for Admission to DCBL
  </h5>
  <h6 className="col-12 col-md-5 fw-semibold text-dark text-md-end border-bottom pb-2 mb-2 mb-md-0">
    <a href="#change-password-card" className="text-decoration-none text-dark">
      <FontAwesomeIcon icon={faKey} className="text-warning me-2" />
      <u>Change Password</u>
      <FontAwesomeIcon icon={faSquareCaretDown} className="text-dark ms-2" />
    </a>
  </h6>
</div>


<div className="row px-3 bg-light rounded-0 mb-4 border">
<div className="col-12">
<div className="row">
<div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">Programme:</div>
<div className="col-12 col-md-7 sans fs-6 fw-bold text-dark text-start mt-2">Diploma Course in Bengali Language (DCBL)</div>
<div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">Academic Session:</div>
<div className="col-12 col-md-7 sans fs-6 fw-normal text-dark text-start mt-2">{candidateSession}</div>
<div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">Batch Refrerence:</div>
<div className="col-12 col-md-7 sans fs-6 fw-normal text-dark text-start mt-2">{candidateBatch}</div>
  
  <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">Admission Registration Number (ARN):</div>
  <div className="col-12 col-md-7 sans fs-6 fw-bold ls-1 text-dark text-start mt-2">{candidateArn}</div>
  
  <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2 mb-3">Class Roll Number (CRN):</div>
  <div className="col-12 col-md-7 sans fs-6 fw-normal text-dark text-start mt-2 mb-3">
  {accountStatus === "ADMITTED" ? (
        <code className="text-primary fs-6">{effectiveRoll || "_"}</code>
      ) : (
        <span className="badge bg-warning text-dark fw-normal rounded-0">Pending Verification</span>
      )}
  </div></div></div></div>
          
          
          
          
          
          
          

<div className="row px-3 bg-light rounded-0 mb-4 border">

  <div className="col-12">
  <div className="row">
  <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">Name:</div>
  <div className="col-12 col-md-7 sans fs-6 fw-bold text-dark text-start mt-2">{candidateName}</div>
  
  <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">Date of Birth:</div>
  <div className="col-12 col-md-7 sans fs-6 fw-normal text-dark text-start mt-2">{candidateDob || "—"}</div>
  
  <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">Mother's Name</div>
  <div className="col-12 col-md-7 sans fs-6 fw-normal text-dark text-start mt-2">{candidateMother}</div>
   <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2 mb-3">Father's Name</div>
  <div className="col-12 col-md-7 sans fs-6 fw-normal text-dark text-start mt-2 mb-3">{candidateFather}</div>
 
  </div></div></div>
  
  
  
  
  
  
 


 



{/* Detailed Particulars Grid - Clean, Candidate Friendly 4-Box Layout */}
<div className="row g-3">
  {/* Box 1: Identity & Contact Details */}
  
  <div className="col-12 col-md-6">
  
    <div className="border p-3 bg-light rounded-0 h-100">
                          <div className="d-flex flex-column gap-2 small">
        <div>
          <span className="text-muted d-block text-start fs-6 fw-normal mt-2">Registered Mobile Number:</span>
          <span className="sans fs-6 fw-bold text-dark text-start">+91 {candidateMobile}</span>
        </div>
        <div>
          <span className="text-muted d-block text-start fs-6 fw-normal mt-2">Registered Email ID:</span>
          <span className=" sans fs-6 fw-bold text-dark text-start">{candidateEmail}</span>
        </div>
        <div>
          <span className="text-muted d-block text-start fs-6 fw-semibold mt-2">Permanent Residence</span>
          <span className="text-muted d-block text-start fs-6 fw-normal mt-0">District:</span>
          <span className=" sans fs-6 fw-bold text-dark text-start">{candidateDistrict}</span>
          <span className="text-muted d-block text-start fs-6 fw-normal mt-0">State:</span>
          <span className=" sans fs-6 fw-bold text-dark text-start">{candidateState}</span>       
        </div></div></div></div>
       
      
    <div className="col-12 col-md-6">
  
    <div className="border p-3 bg-light rounded-0 h-100">
      <div className="d-flex flex-column gap-2 small">
      <div>
      <span className="text-muted d-block text-start fs-6 fw-normal mt-2">HSLC Passing Year:</span>
          <span className="sans fs-6 fw-bold text-dark text-start">{candidateHslc}</span>
       </div>
       <div>
       <span className="text-muted d-block text-start fs-6 fw-normal mt-2">Studied Bengali in Class 10</span>
        <span className={`fw-bold fs-5 ${bengaliStatus === "YES" ? "text-success" : "text-danger"}`}>
        {bengaliStatus}</span>
        </div>
<div>
<span className="text-danger d-block text-start fs-6 fw-semibold mt-2">DCBL Admission Test (DAT)</span>
<span className="text-muted d-block text-start fs-6 fw-normal mt-0">Centre:</span>
<span className=" sans fs-6 fw-bold text-dark text-start">{candidateCentre}</span>
<span className="text-muted d-block text-start fs-6 fw-normal mt-0">Venue:</span>
<span className=" sans fs-6 fw-bold text-dark text-start">{candidateVenue}</span>       
</div>
</div></div></div>
</div>
</div>

<div className="card border-0 shadow-sm rounded-0 bg-white p-4">
<div className="row g-3 bg-light rounded-0 mb-1 py-2 align-items-center">


  <span className="col-12 col-md-7 fw-bold text-dark text-start border-bottom pb-2 mb-2 mb-md-0">
    <FontAwesomeIcon icon={faCalendarDays } className="text-primary me-2" /> Date & Time of Registration 
 
 
 
  </span>
  <span className="col-12 col-md-5 fw-semibold text-dark text-md-end border-bottom pb-2 mb-2 mb-md-0">
    <a href="#change-password-card" className="text-decoration-none text-dark">
      <FontAwesomeIcon icon={faKey} className="text-warning me-2" />
      <u>Change Password</u>
      <FontAwesomeIcon icon={faSquareCaretDown} className="text-dark ms-2" />
    </a>
  </span>
</div>
</div>

                  {/* CHANGE PASSWORD CARD */}
                  <div className="card border-0 shadow-sm rounded-0 bg-white p-4" id="change-password-card">
                    <h5 className="fw-bold text-dark border-bottom pb-2 mb-3">
                      <FontAwesomeIcon icon={faKey} className="text-warning me-2" /> Change Password
                    </h5>
                    <form onSubmit={handleChangePassword} className="d-flex flex-column gap-3">
                      {/* Current Password Field */}
                      <div>
                        <label className="form-label fw-bold small text-dark">Current Password *</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-secondary border-opacity-25 rounded-0">
                            <FontAwesomeIcon icon={faLock} className="text-secondary" />
                          </span>
                          <input 
                            type={showCurrentPassword ? "text" : "password"} 
                            placeholder="Enter current password" 
                            className="form-control rounded-0" 
                            value={currentPassword} 
                            onChange={(e) => setCurrentPassword(e.target.value)} 
                            required 
                          />
                          <button 
                            type="button" 
                            className="btn btn-outline-secondary rounded-0" 
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          >
                            <FontAwesomeIcon icon={showCurrentPassword ? faEyeSlash : faEye} />
                          </button>
                        </div>
                      </div>

                      {/* New Password & Confirm Password */}
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label fw-bold small text-dark">New Password *</label>
                          <div className="input-group">
                            <span className="input-group-text bg-light border-secondary border-opacity-25 rounded-0">
                              <FontAwesomeIcon icon={faLock} className="text-secondary" />
                            </span>
                            <input 
                              type={showPasswordUI ? "text" : "password"} 
                              placeholder="Choose a secure password" 
                              className="form-control rounded-0" 
                              value={newPassword} 
                              onChange={(e) => setNewPassword(e.target.value)} 
                              required 
                            />
                            <button 
                              type="button" 
                              className="btn btn-outline-secondary rounded-0" 
                              onClick={() => setShowPasswordUI(!showPasswordUI)}
                            >
                              <FontAwesomeIcon icon={showPasswordUI ? faEyeSlash : faEye} />
                            </button>
                          </div>
                          
                          {/* Live Visual Password Criteria Checklist */}
                          <div className="mt-2 p-2 border border-secondary border-opacity-25 rounded-0 bg-light">
                            <small className="fw-semibold text-dark d-block mb-1">
                              Your password must have:
                            </small>
                            <ul className="list-unstyled mb-0">
                              <li className={`small ${passValidation.minLength ? "text-success" : "text-danger"}`}>
                                <FontAwesomeIcon icon={passValidation.minLength ? faCheckCircle : faTimesCircle} className="me-1" />
                                At least 8 characters long
                              </li>
                              <li className={`small ${passValidation.hasLowercase ? "text-success" : "text-danger"}`}>
                                <FontAwesomeIcon icon={passValidation.hasLowercase ? faCheckCircle : faTimesCircle} className="me-1" />
                                One small letter (a-z)
                              </li>
                              <li className={`small ${passValidation.hasUppercase ? "text-success" : "text-danger"}`}>
                                <FontAwesomeIcon icon={passValidation.hasUppercase ? faCheckCircle : faTimesCircle} className="me-1" />
                                One capital letter (A-Z)
                              </li>
                              <li className={`small ${passValidation.hasNumber ? "text-success" : "text-danger"}`}>
                                <FontAwesomeIcon icon={passValidation.hasNumber ? faCheckCircle : faTimesCircle} className="me-1" />
                                One number (0-9)
                              </li>
                            </ul>
                          </div>

                        </div>

                        <div className="col-md-6">
                          <label className="form-label fw-bold small text-dark">Confirm New Password *</label>
                          <div className="input-group">
                            <span className="input-group-text bg-light border-secondary border-opacity-25 rounded-0">
                              <FontAwesomeIcon icon={faLock} className="text-secondary" />
                            </span>
                            <input 
                              type={showConfirmPasswordUI ? "text" : "password"} 
                              placeholder="Re-enter the same password" 
                              className={`form-control rounded-0 ${confirmPassword.length > 0 && newPassword !== confirmPassword ? "is-invalid" : confirmPassword.length > 0 && passValidation.isValid && newPassword === confirmPassword ? "is-valid" : ""}`} 
                              value={confirmPassword} 
                              onChange={(e) => setConfirmPassword(e.target.value)} 
                              required 
                            />
                            <button 
                              type="button" 
                              className="btn btn-outline-secondary rounded-0" 
                              onClick={() => setShowConfirmPasswordUI(!showConfirmPasswordUI)}
                            >
                              <FontAwesomeIcon icon={showConfirmPasswordUI ? faEyeSlash : faEye} />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Security Verification (Captcha Check) */}
                      <div className="row g-3 border-top pt-2 mt-1">
                        <div className="col-12">
                          <label className="form-label fw-bold text-dark small mb-2 align-items-end">
                            Security Verification: Enter the text from the box (case-sensitive). *
                          </label>
                          <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-3">
                            <div 
                              className="border border-secondary rounded-0 bg-light text-dark d-flex align-items-center justify-content-center px-4 py-2 user-select-none shadow-sm"
                              style={{
                                fontFamily: "Arial, Helvetica, sans-serif",
                                fontSize: "20px",
                                fontWeight: "900",
                                letterSpacing: "4px",
                                textDecoration: "line-through",
                                fontStyle: "italic",
                                backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 10px, #e2e8f0 10px, #e2e8f0 20px)",
                                minWidth: "130px",
                                height: "40px",
                              }}
                            >
                              {captchaText}
                            </div>
                            
                            <button 
                              type="button" 
                              onClick={refreshCaptcha} 
                              className="btn btn-outline-secondary py-2 px-3 rounded-0" 
                              title="Refresh Captcha"
                            >
                              <FontAwesomeIcon icon={faSync} />
                            </button>
                            <input 
                              type="text" 
                              className={`form-control flex-grow-1 py-2 rounded-0 ${captchaError ? 'is-invalid' : ''}`} 
                              placeholder="Letters are case-sensitive" 
                              value={userCaptcha} 
                              onChange={(e) => {
                                setUserCaptcha(e.target.value);
                                setCaptchaError('');
                              }} 
                              required 
                            />
                          </div>
                          {captchaError && <div className="text-danger small mt-1">{captchaError}</div>}
                        </div>
                      </div>

                      {/* Submit Action Button */}
                      <div className="mt-4 text-center d-flex flex-column align-items-center gap-3">
                        <button 
                          type="submit" 
                          className={`btn btn-lg fw-bold px-5 py-2 rounded-0 ${(passValidation.isValid && userCaptcha.trim().length > 0 && currentPassword.trim().length > 0) ? "btn-primary shadow-sm" : "btn-secondary opacity-75"}`} 
                          disabled={passwordLoading || !passValidation.isValid || !userCaptcha.trim() || !currentPassword.trim()}
                        >
                          {passwordLoading ? (
                            <>
                              <FontAwesomeIcon icon={faSpinner} spin className="me-2" /> Updating Password...
                            </>
                          ) : (
                            "Update Password"
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 4: ADMISSION APPLICATIONS */}
              {activeTab === "applications" && (
                <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                  <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-4">
                    <FontAwesomeIcon icon={faClipboardList} className="text-primary fs-4" />
                    <div>
                      <h5 className="fw-bold text-dark mb-0">DCBL Admission Registration</h5>
                      <small className="text-muted">Diploma Course in Bengali Language (DCBL)</small>
                    </div>
                  </div>
                  {registrations.length === 0 ? (
                    <div className="text-center py-5">
                      <FontAwesomeIcon icon={faFileAlt} className="text-muted fs-1 mb-3 opacity-50" />
                      <h6 className="fw-bold text-dark">No Registration Form Submitted</h6>
                      <p className="text-muted small mb-3">You have not registered for the DCBL Admission Test ({examName}) yet.</p>
                      <button type="button" onClick={openRegistrationForm} className="btn btn-primary rounded-0 fw-bold px-4 py-2">
                        Fill Admission Registration Form <FontAwesomeIcon icon={faArrowRight} className="ms-2" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      {registrations.map((reg, idx) => (
                        <div key={reg.id || idx} className="border rounded-0 p-3 mb-3 bg-light">
                          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2 border-bottom">
                            <div>
                              <span className="badge bg-secondary rounded-0 me-2">Application #{idx + 1}</span>
                              <span className="badge bg-success rounded-0">{reg.status || "SUBMITTED"}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDownloadPhase1Admit(reg)}
                              className="btn btn-sm btn-success rounded-0 fw-bold px-3 py-2"
                            >
                              <FontAwesomeIcon icon={faDownload} className="me-1" /> Download DAT Admit Card
                            </button>
                          </div>
                          <div className="row g-2 small">

                            <div className="col-sm-4">
                              <span className="text-muted d-block">Registration Number:</span>
                              <span className="fw-bold font-monospace text-dark fs-6">{regNoOf(reg)}</span>
                            </div>
                            <div className="col-sm-4">
                              <span className="text-muted d-block">Candidate Name:</span>
                              <span className="fw-bold text-dark">{reg.fullName || user.name || "—"}</span>
                            </div>
                            <div className="col-sm-4">
                              <span className="text-muted d-block">Exam Centre:</span>
                              <span className="fw-bold text-dark">{reg.examCentre || "SILCHAR"}</span>
                            </div>
                            <div className="col-sm-4">
                              <span className="text-muted d-block">Submission Date:</span>
                              <span className="fw-bold text-dark">{reg.submittedAt ? formatUniversalDate(new Date(reg.submittedAt)) : "—"}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                      {!checkingDat && datResult?.published && (
                        <div className="mt-4 pt-3 border-top">
                          <h6 className="fw-bold text-dark mb-2">Admission Test (DAT) Result</h6>
                          {datResult.resultStatus?.toUpperCase() === "SELECTED" ? (
                            <div className="alert alert-success rounded-0 mb-0 border-0">
                              <h6 className="fw-bold mb-1"><FontAwesomeIcon icon={faCheckCircle} className="me-2" />Congratulations, SELECTED!</h6>
                              <p className="small mb-2">You are eligible to complete the final admission process.</p>
                              <button type="button" onClick={() => setActiveTab('admission_form')} className="btn btn-success btn-sm fw-bold rounded-0 px-3 py-2">
                                Proceed to Admission Form <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                              </button>
                            </div>
                          ) : (
                            <div className="alert alert-danger rounded-0 mb-0 border-0 py-2">
                              <h6 className="fw-bold mb-0"><FontAwesomeIcon icon={faTimes} className="me-2" />NOT SELECTED</h6>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: ACADEMICS */}
              {activeTab === "academics" && (
                <div className="d-flex flex-column gap-4">
                  <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                    <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-3">
                      <FontAwesomeIcon icon={faBook} className="text-info fs-4" />
                      <div>
                        <h5 className="fw-bold text-dark mb-0">DCBL Academics &amp; Study Materials</h5>
                        <small className="text-muted">Diploma Course in Bengali Language (DCBL)</small>
                      </div>
                    </div>
                    <p className="small text-muted mb-4">
                      Access official study material, prescribed syllabus, academic project guidelines, and assignments provided by the Samiti.
                    </p>
                    <div className="row g-3">
                      {[
                        { name: "Academic Calendar", desc: "Session timeline, exam schedules, and holidays", url: "https://barakbanga.in/dcbl-calendar.html", icon: faCalendarAlt },
                        { name: "Syllabus", desc: "Detailed course structure for 1st & 2nd Semesters", url: "https://barakbanga.in/dcbl-syllabus.html", icon: faBookOpen },
                        { name: "Textbooks", desc: "Digital study material and reference texts", url: "https://barakbanga.in/dcbl-textbooks.html", icon: faBook },
                        { name: "Kapalkundala (Novel)", desc: "Bankim Chandra Chattopadhyay's classic text", url: "https://barakbanga.in/dcbl-kk.html", icon: faBookOpen },
                        { name: "Assignments", desc: "Internal assessment questions and submission instructions", url: "https://barakbanga.in/dcbl-assignments.html", icon: faClipboardCheck },
                        { name: "Academic Project", desc: "Project topics, guidelines, and evaluation scheme", url: "https://barakbanga.in/dcbl-project.html", icon: faFileAlt },
                        { name: "Previous Questions", desc: "Past year examination question papers", url: "https://barakbanga.in/calendar.html", icon: faFileAlt },
                        { name: "Notice Board", desc: "Latest academic announcements & notifications", url: "https://barakbanga.in/dcbl-notices.html", icon: faInfoCircle },
                      ].map(item => (
                        <div className="col-md-6" key={item.name}>
                          <div className="card h-100 border p-3 rounded-0 bg-light">
                            <div className="d-flex align-items-start gap-3">
                              <div className="p-2 bg-white border text-primary">
                                <FontAwesomeIcon icon={item.icon} className="fs-5" />
                              </div>
                              <div className="flex-grow-1">
                                <h6 className="fw-bold text-dark mb-1">{item.name}</h6>
                                <p className="small text-muted mb-2" style={{ fontSize: "12px" }}>{item.desc}</p>
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-sm btn-outline-dark fw-bold rounded-0 px-2 py-1"
                                  style={{ fontSize: "11px" }}
                                >
                                  Open Resource &rarr;
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: SEMESTER EXAMINATIONS */}
              {activeTab === "sem_exam" && (
                accountStatus === "PENDING" ? renderLockedMessage() : (
                  <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                    <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-3">
                      <FontAwesomeIcon icon={faFileAlt} className="text-warning fs-4" />
                      <div>
                        <h5 className="fw-bold text-dark mb-0">DCBL Semester Examination Form</h5>
                        <small className="text-muted">{cleanMainExamTitle}</small>
                      </div>
                    </div>
                    {!student ? (
                      <div>
                        {rollLookupError && (
                          <div className={`alert ${ownershipDenied ? "alert-danger" : "alert-warning"} rounded-0 small mb-3 border-0`}>
                            <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                            {rollLookupError}
                          </div>
                        )}
                        <p className="small text-muted mb-3">
                          Please enter your Class Roll Number to retrieve your student profile and fill the examination form.
                        </p>
                        <div className="row g-2 align-items-end" style={{ maxWidth: "480px" }}>
                          <div className="col-sm-5">
                            <label className="form-label fw-bold small text-dark">Class Roll Number *</label>
                            <input
                              type="text"
                              className="form-control rounded-0 font-monospace"
                              placeholder="e.g. 10001"
                              value={rollNumberInput}
                              onChange={(e) => setRollNumberInput(e.target.value)}
                            />
                          </div>
                          <div className="col-sm-4">
                            <button
                              type="button"
                              onClick={handleFetchStudentByRoll}
                              disabled={rollLookupLoading || !rollNumberInput.trim()}
                              className="btn btn-primary rounded-0 fw-bold w-100"
                            >
                              {rollLookupLoading ? <FontAwesomeIcon icon={faSpinner} spin /> : "Verify Roll"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="p-3 bg-light border mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
                          <div>
                            <span className="small text-muted d-block">Verified Student Profile</span>
                            <h6 className="fw-bold text-dark mb-0">{student.fullName} (Roll: {student.classRollNumber})</h6>
                          </div>
                          {!semExamApp && (
                            <button type="button" onClick={handleResetRollLookup} className="btn btn-sm btn-outline-secondary rounded-0">
                              Change Roll
                            </button>
                          )}
                        </div>
                        {semExamApp || examStep === 3 ? (
                          <div className="border border-success bg-light p-4 rounded-0">
                            <div className="d-flex align-items-center gap-2 text-success mb-3">
                              <FontAwesomeIcon icon={faCheckCircle} className="fs-4" />
                              <h5 className="fw-bold mb-0">Examination Application Submitted</h5>
                            </div>
                            <div className="row g-2 small mb-3">
                              <div className="col-sm-4">
                                <span className="text-muted d-block">Examination Type:</span>
                                <span className="fw-bold text-dark">{semExamApp?.examType || examType}</span>
                              </div>
                              <div className="col-sm-4">
                                <span className="text-muted d-block">Exam Centre:</span>
                                <span className="fw-bold text-dark">{semExamApp?.examCentre || examCentreRegular}</span>
                              </div>
                              <div className="col-sm-4">
                                <span className="text-muted d-block">Payment UTR:</span>
                                <span className="fw-bold font-monospace text-dark">{semExamApp?.paymentUtr || paymentUtr}</span>
                              </div>
                              <div className="col-sm-4">
                                <span className="text-muted d-block">Payment Date:</span>
                                <span className="fw-bold text-dark">{semExamApp?.paymentDate || `${payDay}/${payMonth}/${payYear}`}</span>
                              </div>
                            </div>
                            <div className="d-flex flex-wrap gap-2 pt-2 border-top">
                              <button type="button" onClick={() => handleDownloadSemAdmit("REGULAR")} className="btn btn-primary btn-sm fw-bold px-3 py-2 rounded-0">
                                <FontAwesomeIcon icon={faDownload} className="me-1" /> Download Admit Card
                              </button>
                              <button type="button" onClick={() => setActiveTab("sem_exam_results")} className="btn btn-outline-secondary btn-sm fw-bold px-3 py-2 rounded-0">
                                <FontAwesomeIcon icon={faGraduationCap} className="me-1" /> View Semester Results
                              </button>
                            </div>
                          </div>
                        ) : examStep === 1 ? (
                          <form onSubmit={handleProceedToReview} className="d-flex flex-column gap-3">
                            <div>
                              <label className="form-label fw-bold small text-dark">Select Examination Category *</label>
                              <div className="d-flex flex-wrap gap-3">
                                {!isArrearsBatchOnly && (
                                  <div className="form-check">
                                    <input 
                                      className="form-check-input" 
                                      type="radio" 
                                      id="examRegular" 
                                      name="examType" 
                                      value="REGULAR" 
                                      checked={examType === "REGULAR"} 
                                      onChange={() => setExamType("REGULAR")} 
                                    />
                                    <label className="form-check-label small fw-bold" htmlFor="examRegular">
                                      Regular Examination
                                    </label>
                                  </div>
                                )}
                                <div className="form-check">
                                  <input 
                                    className="form-check-input" 
                                    type="radio" 
                                    id="examArrears" 
                                    name="examType" 
                                    value="ARREARS" 
                                    checked={examType === "ARREARS"} 
                                    onChange={() => setExamType("ARREARS")} 
                                  />
                                  <label className="form-check-label small fw-bold" htmlFor="examArrears">
                                    Arrears Examination Only
                                  </label>
                                </div>
                                {regularSemesterConfig === "SECOND" && !isArrearsBatchOnly && (
                                  <div className="form-check">
                                    <input 
                                      className="form-check-input" 
                                      type="radio" 
                                      id="examBoth" 
                                      name="examType" 
                                      value="BOTH" 
                                      checked={examType === "BOTH"} 
                                      onChange={() => setExamType("BOTH")} 
                                    />
                                    <label className="form-check-label small fw-bold" htmlFor="examBoth">
                                      Both (2nd Sem Regular + 1st Sem Arrears)
                                    </label>
                                  </div>
                                )}
                              </div>
                            </div>
                            {(examType === "ARREARS" || examType === "BOTH") && (
                              <div className="border p-3 bg-light">
                                <label className="form-label fw-bold small text-dark mb-2">Select Arrears Papers *</label>
                                <div className="row g-2">
                                  {["Paper-I", "Paper-II", "Paper-III", "Paper-IV"].map((paper) => (
                                    <div className="col-6 col-sm-3" key={paper}>
                                      <div className="form-check">
                                        <input
                                          className="form-check-input"
                                          type="checkbox"
                                          id={`paper_${paper}`}
                                          checked={arrearsPapers.includes(paper)}
                                          onChange={() => handleToggleArrearsPaper(paper)}
                                          disabled={examType === "BOTH" && (paper === "Paper-III" || paper === "Paper-IV")}
                                        />
                                        <label className="form-check-label small" htmlFor={`paper_${paper}`}>
                                          {paper}
                                        </label>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            <div className="row g-3">
                              <div className="col-md-6">
                                <label className="form-label fw-bold small text-dark">Examination Centre *</label>
                                <select 
                                  className="form-select rounded-0" 
                                  value={examCentreRegular} 
                                  onChange={(e) => setExamCentreRegular(e.target.value)}
                                >
                                  <option value="SILCHAR">Silchar Centre</option>
                                  <option value="KARIMGANJ">Karimganj Centre</option>
                                  <option value="HAILAKANDI">Hailakandi Centre</option>
                                </select>
                              </div>
                              <div className="col-md-6">
                                <label className="form-label fw-bold small text-dark">Calculated Fee</label>
                                <div className="form-control rounded-0 bg-light fw-bold text-success font-monospace">
                                  ₹{totalCalculatedFee}
                                </div>
                              </div>
                            </div>
                            <div className="row g-3">
                              <div className="col-md-6">
                                <label className="form-label fw-bold small text-dark">Payment UTR / Transaction No. *</label>
                                <input
                                  type="text"
                                  className="form-control rounded-0 font-monospace"
                                  placeholder="Enter transaction reference"
                                  value={paymentUtr}
                                  onChange={(e) => setPaymentUtr(e.target.value)}
                                  required
                                />
                              </div>
                              <div className="col-md-6">
                                <label className="form-label fw-bold small text-dark">Payment Date *</label>
                                <div className="d-flex gap-2">
                                  <input type="text" placeholder="DD" maxLength={2} className="form-control rounded-0 text-center" value={payDay} onChange={(e) => setPayDay(e.target.value)} required />
                                  <input type="text" placeholder="MM" maxLength={2} className="form-control rounded-0 text-center" value={payMonth} onChange={(e) => setPayMonth(e.target.value)} required />
                                  <input type="text" placeholder="YYYY" maxLength={4} className="form-control rounded-0 text-center" value={payYear} onChange={(e) => setPayYear(e.target.value)} required />
                                </div>
                              </div>
                            </div>
                            <div className="form-check mt-2">
                              <input 
                                type="checkbox" 
                                className="form-check-input" 
                                id="semExamDecl" 
                                checked={declarationChecked} 
                                onChange={(e) => setDeclarationChecked(e.target.checked)} 
                                required 
                              />
                              <label className="form-check-label small text-muted" htmlFor="semExamDecl">
                                I hereby declare that all particulars stated in this examination application are true, complete, and correct.
                              </label>
                            </div>
                            <div>
                              <button 
                                type="submit" 
                                disabled={!isReadyForReview} 
                                className="btn btn-primary rounded-0 fw-bold px-4 py-2"
                              >
                                Proceed to Review &rarr;
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div>
                            <h6 className="fw-bold text-dark border-bottom pb-2 mb-3">Review Application Details</h6>
                            <div className="bg-light p-3 border mb-3">
                              <ReviewRow label="Candidate Name" value={student.fullName} />
                              <ReviewRow label="Class Roll Number" value={student.classRollNumber} />
                              <ReviewRow label="Examination Category" value={examType} />
                              {(examType === "ARREARS" || examType === "BOTH") && (
                                <ReviewRow label="Arrears Papers" value={arrearsPapers.join(",")} />
                              )}
                              <ReviewRow label="Examination Centre" value={examCentreRegular} />
                              <ReviewRow label="Total Examination Fee" value={`₹${totalCalculatedFee}`} />
                              <ReviewRow label="Payment Reference (UTR)" value={paymentUtr} />
                              <ReviewRow label="Payment Date" value={`${payDay}/${payMonth}/${payYear}`} />
                            </div>
                            <div className="d-flex gap-2">
                              <button type="button" onClick={() => setExamStep(1)} className="btn btn-outline-secondary rounded-0 px-3 py-2 fw-bold">
                                Back to Edit
                              </button>
                              <button type="button" onClick={handleSubmitExamForm} disabled={submitting} className="btn btn-success rounded-0 px-4 py-2 fw-bold">
                                {submitting ? <><FontAwesomeIcon icon={faSpinner} spin className="me-2" /> Submitting...</> : "Confirm & Submit"}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              )}

              {/* TAB 7: SEMESTER RESULTS */}
              {activeTab === "sem_exam_results" && (
                accountStatus === "PENDING" ? renderLockedMessage() : renderSemResults()
              )}

              {/* TAB 8: RESCRUTINY */}
              {activeTab === "rescrutiny" && (
                accountStatus === "PENDING" ? renderLockedMessage() : <CandidateRescrutinyPanel />
              )}

              {/* TAB 9: CERTIFICATES */}
              {activeTab === "certificate" && (
                accountStatus === "PENDING" ? renderLockedMessage() : (
                  <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                    <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-3">
                      <FontAwesomeIcon icon={faCertificate} className="text-warning fs-4" />
                      <div>
                        <h5 className="fw-bold text-dark mb-0">DCBL Certificate Application</h5>
                        <small className="text-muted">Apply for Mark Sheet (MSPC) and Diploma Certificates</small>
                      </div>
                    </div>
                    <div className="d-flex gap-2 mb-4">
                      <button
                        type="button"
                        onClick={() => setCertificateSubTab("check")}
                        className={`btn btn-sm rounded-0 fw-bold ${certificateSubTab === "check" ? "btn-dark" : "btn-outline-dark"}`}
                      >
                        Check Eligibility
                      </button>
                      <button
                        type="button"
                        onClick={() => setCertificateSubTab("apply")}
                        className={`btn btn-sm rounded-0 fw-bold ${certificateSubTab === "apply" ? "btn-dark" : "btn-outline-dark"}`}
                      >
                        Apply Online
                      </button>
                      <button
                        type="button"
                        onClick={() => setCertificateSubTab("status")}
                        className={`btn btn-sm rounded-0 fw-bold ${certificateSubTab === "status" ? "btn-dark" : "btn-outline-dark"}`}
                      >
                        Application Status
                      </button>
                    </div>
                    {certificateSubTab === "check" && (
                      <div>
                        {eligibilityError && (
                          <div className="alert alert-warning rounded-0 small mb-3 border-0">
                            <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                            {eligibilityError}
                          </div>
                        )}
                        <div className="row g-2 align-items-end mb-4" style={{ maxWidth: "480px" }}>
                          <div className="col-sm-5">
                            <label className="form-label fw-bold small text-dark">Class Roll Number *</label>
                            <input
                              type="text"
                              className="form-control rounded-0 font-monospace"
                              placeholder="Enter Class Roll No."
                              value={classRollInput}
                              onChange={(e) => setClassRollInput(e.target.value)}
                            />
                          </div>
                          <div className="col-sm-4">
                            <button
                              type="button"
                              onClick={() => handleCheckEligibility()}
                              disabled={eligibilityChecking || !classRollInput.trim()}
                              className="btn btn-primary rounded-0 fw-bold w-100"
                            >
                              {eligibilityChecking ? <FontAwesomeIcon icon={faSpinner} spin /> : "Verify"}
                            </button>
                          </div>
                        </div>
                        {eligibilityResult && (
                          <div className="row g-3">
                            <div className="col-md-6">
                              <div className="border p-3 rounded-0 bg-light h-100 d-flex flex-column justify-content-between">
                                <div>
                                  <h6 className="fw-bold text-dark">Mark Sheet (MSPC)</h6>
                                  <p className="small text-muted mb-2">Marksheet-cum-Provisional Certificate</p>
                                  <span className={`badge ${eligibilityResult.mspc?.isEligible ? "bg-success" : "bg-danger"} rounded-0 mb-2`}>
                                    {eligibilityResult.mspc?.isEligible ? "ELIGIBLE" : "NOT ELIGIBLE"}
                                  </span>
                                  {eligibilityResult.mspc?.isEligible && (
                                    <div className="small text-muted">
                                      <div>Year of Passing: <strong>{eligibilityResult.mspc.eligibilityData?.yearOfPassing || "—"}</strong></div>
                                      <div>Grade: <strong>{eligibilityResult.mspc.eligibilityData?.grade || "—"}</strong></div>
                                    </div>
                                  )}
                                </div>
                                {eligibilityResult.mspc?.alreadyIssued ? (
                                  <div className="alert alert-danger rounded-0 mt-3 mb-0 border-0 p-2 fw-bold" style={{ fontSize: "12px" }}>
                                    <FontAwesomeIcon icon={faExclamationTriangle} className="me-1" />
                                    Certificate already issued. Please contact the Office for any query regarding the Certificate.
                                  </div>
                                ) : eligibilityResult.mspc?.isEligible && !eligibilityResult.mspc?.hasApplied && (
                                  <button
                                    type="button"
                                    onClick={() => { setTargetCertType("MSPC"); setCertificateSubTab("apply"); }}
                                    className="btn btn-sm btn-primary rounded-0 fw-bold mt-3"
                                  >
                                    Apply for MSPC (₹150)
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="col-md-6">
                              <div className="border p-3 rounded-0 bg-light h-100 d-flex flex-column justify-content-between">
                                <div>
                                  <h6 className="fw-bold text-dark">Diploma Certificate</h6>
                                  <p className="small text-muted mb-2">Original Diploma Award Document</p>
                                  <span className={`badge ${eligibilityResult.diploma?.isEligible ? "bg-success" : "bg-danger"} rounded-0 mb-2`}>
                                    {eligibilityResult.diploma?.isEligible ? "ELIGIBLE" : "NOT ELIGIBLE"}
                                  </span>
                                  {eligibilityResult.diploma?.isEligible && (
                                    <div className="small text-muted">
                                      <div>Year of Passing: <strong>{eligibilityResult.diploma.eligibilityData?.yearOfPassing || "—"}</strong></div>
                                      <div>Grade: <strong>{eligibilityResult.diploma.eligibilityData?.grade || "—"}</strong></div>
                                    </div>
                                  )}
                                </div>
                                {eligibilityResult.diploma?.alreadyIssued ? (
                                  <div className="alert alert-danger rounded-0 mt-3 mb-0 border-0 p-2 fw-bold" style={{ fontSize: "12px" }}>
                                    <FontAwesomeIcon icon={faExclamationTriangle} className="me-1" />
                                    Certificate already issued. Please contact the Office for any query regarding the Certificate.
                                  </div>
                                ) : eligibilityResult.diploma?.isEligible && !eligibilityResult.diploma?.hasApplied && (
                                  <button
                                    type="button"
                                    onClick={() => { setTargetCertType("DIPLOMA"); setCertificateSubTab("apply"); }}
                                    className="btn btn-sm btn-primary rounded-0 fw-bold mt-3"
                                  >
                                    Apply for Diploma (₹250)
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    {certificateSubTab === "apply" && (
                      <div>
                        {!eligibilityResult ? (
                          <div className="alert alert-secondary rounded-0 small border-0">
                            Please verify your Class Roll Number under the <strong>Check Eligibility</strong> tab before applying.
                          </div>
                        ) : (
                          <form onSubmit={handleSubmitCertificate} className="d-flex flex-column gap-3" style={{ maxWidth: "600px" }}>
                            <div>
                              <label className="form-label fw-bold small text-dark">Certificate Type *</label>
                              <div className="d-flex gap-3">
                                <div className="form-check">
                                  <input
                                    type="radio"
                                    className="form-check-input"
                                    id="certMSPC"
                                    name="certType"
                                    checked={targetCertType === "MSPC"}
                                    onChange={() => setTargetCertType("MSPC")}
                                    disabled={!eligibilityResult.mspc?.isEligible || eligibilityResult.mspc?.hasApplied || eligibilityResult.mspc?.alreadyIssued}
                                  />
                                  <label className="form-check-label small fw-bold" htmlFor="certMSPC">MSPC (₹150)</label>
                                </div>
                                <div className="form-check">
                                  <input
                                    type="radio"
                                    className="form-check-input"
                                    id="certDIPLOMA"
                                    name="certType"
                                    checked={targetCertType === "DIPLOMA"}
                                    onChange={() => setTargetCertType("DIPLOMA")}
                                    disabled={!eligibilityResult.diploma?.isEligible || eligibilityResult.diploma?.hasApplied || eligibilityResult.diploma?.alreadyIssued}
                                  />
                                  <label className="form-check-label small fw-bold" htmlFor="certDIPLOMA">Diploma Certificate (₹250)</label>
                                </div>
                              </div>
                            </div>
                            <div className="row g-2">
                              <div className="col-sm-4">
                                <label className="form-label fw-bold small text-dark">Payment UTR / Ref *</label>
                                <input
                                  type="text"
                                  className="form-control rounded-0 font-monospace"
                                  placeholder="Enter transaction reference"
                                  value={certPaymentUtr}
                                  onChange={(e) => setCertPaymentUtr(e.target.value)}
                                  required
                                />
                              </div>
                              <div className="col-sm-4">
                                <label className="form-label fw-bold small text-dark">Payment Date *</label>
                                <div className="d-flex gap-2">
                                  <input type="text" placeholder="DD" maxLength={2} className="form-control rounded-0 text-center" value={certPayDay} onChange={(e) => setCertPayDay(e.target.value)} required />
                                  <input type="text" placeholder="MM" maxLength={2} className="form-control rounded-0 text-center" value={certPayMonth} onChange={(e) => setCertPayMonth(e.target.value)} required />
                                  <input type="text" placeholder="YYYY" maxLength={4} className="form-control rounded-0 text-center" value={certPayYear} onChange={(e) => setPayYear(e.target.value)} required />
                                </div>
                              </div>
                            </div>
                            <div className="form-check">
                              <input
                                type="checkbox"
                                className="form-check-input"
                                id="certDecl"
                                checked={certDeclChecked}
                                onChange={(e) => setCertDeclChecked(e.target.checked)}
                                required
                              />
                              <label className="form-check-label small text-muted" htmlFor="certDecl">
                                I confirm that the payment particulars provided are authentic and correct.
                              </label>
                            </div>
                            <div>
                              <button
                                type="submit"
                                disabled={!isCertFormValid || certSubmitting}
                                className="btn btn-success rounded-0 fw-bold px-4 py-2"
                              >
                                {certSubmitting ? <><FontAwesomeIcon icon={faSpinner} spin className="me-2" /> Submitting...</> : "Submit Certificate Application"}
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    )}
                    {certificateSubTab === "status" && (
                      <div>
                        {eligibilityResult?.mspc?.application || eligibilityResult?.diploma?.application ? (
                          <div className="d-flex flex-column gap-3">
                            {[eligibilityResult.mspc?.application, eligibilityResult.diploma?.application].filter(Boolean).map((app, i) => (
                              <div key={i} className="border p-3 bg-light rounded-0">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                  <h6 className="fw-bold text-dark mb-0">{app?.certificateType === "MSPC" ? "Mark Sheet (MSPC)" : "Diploma Certificate"}</h6>
                                  <span className="badge bg-primary rounded-0">{app?.status}</span>
                                </div>
                                <div className="row g-2 small">
                                  <div className="col-sm-4">
                                    <span className="text-muted d-block">Application No:</span>
                                    <span className="fw-bold font-monospace">{app?.applicationNo || "—"}</span>
                                  </div>
                                  <div className="col-sm-4">
                                    <span className="text-muted d-block">UTR No:</span>
                                    <span className="fw-bold font-monospace">{app?.paymentUtr || "—"}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-4 text-muted small">
                            No certificate applications found. Verify your Class Roll Number to view submitted applications.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              )}

              {/* TAB 10: PRINT HUB */}
              {activeTab === "printhub" && (
                <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                  <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-4">
                    <FontAwesomeIcon icon={faPrint} className="text-primary fs-4" />
                    <div>
                      <h5 className="fw-bold text-dark mb-0">Print Hub Dashboard</h5>
                      <small className="text-muted">Centralized portal for downloading official documents</small>
                    </div>
                  </div>
                  <div className="row g-4">
                    {/* 1. Admission Documents */}
                    <div className="col-12">
                      <h6 className="fw-bold text-dark bg-light p-2 border-start border-primary border-4 mb-3">1. Admission Documents</h6>
                      <div className="list-group list-group-flush border rounded-0 mb-3">
                        <div className="list-group-item bg-secondary-subtle d-flex justify-content-between align-items-center p-3 border-0">
                          <div>
                            <span className="fw-semibold">Admission Test Admit Card</span>
                            <br />
                            <small className="text-muted">For DCBL Entrance Examination (DAT-25)</small>
                          </div>
                          <button className="btn btn-sm btn-outline-primary fw-bold rounded-0" onClick={() => window.open('/candidate/documents/dat-admit-card', '_blank')}>
                            <FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print
                          </button>
                        </div>
                        <div className="list-group-item bg-secondary-subtle d-flex justify-content-between align-items-center p-3 border-top">
                          <div>
                            <span className="fw-semibold">DCBL Admission Slip</span>
                            <br />
                            <small className="text-muted">Required during document submission</small>
                          </div>
                          <button className="btn btn-sm btn-outline-primary fw-bold rounded-0" onClick={() => window.open('/candidate/documents/admission-slip', '_blank')}>
                            <FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 2. Semester Examinations */}
                    <div className="col-12">
                      <h6 className="fw-bold text-dark bg-light p-2 border-start border-warning border-4 mb-3">2. Semester Examinations (11 chances)</h6>
                      <div className="list-group list-group-flush border rounded-0">
                        <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3 border-bottom">
                          <div><span className="fw-semibold">Semester Exam Fee Receipt</span><br/><small className="text-muted">Receipt of Semester Exam Fee</small></div>
                          <div className="d-flex gap-2">
                            <select className="form-select form-select-sm rounded-0" value={selectedExamApp} onChange={(e) => setSelectedExamApp(e.target.value)} style={{ width: "160px" }}>
                              {[...Array(11)].map((_, i) => <option key={i} value={i+1}>{i+1}{i===0?'st':i===1?'nd':i===2?'rd':'th'} Examination</option>)}
                            </select>
                            <button className="btn btn-sm btn-primary fw-bold rounded-0" onClick={() => window.open(`/candidate/documents/sem-exam-fee-receipt?exam=${selectedExamApp}`, '_blank')}>
                              <FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print
                            </button>
                          </div>
                        </div>
                        <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3 border-bottom">
                          <div><span className="fw-semibold">Admit Cards</span><br/><small className="text-muted">Semester Exam Hall Ticket</small></div>
                          <div className="d-flex gap-2">
                            <select className="form-select form-select-sm rounded-0" value={selectedExamAdmit} onChange={(e) => setSelectedExamAdmit(e.target.value)} style={{ width: "160px" }}>
                              {[...Array(11)].map((_, i) => <option key={i} value={i+1}>{i+1}{i===0?'st':i===1?'nd':i===2?'rd':'th'} Examination</option>)}
                            </select>
                            <button className="btn btn-sm btn-primary fw-bold rounded-0" onClick={() => window.open(`/candidate/documents/sem-admit-card?exam=${selectedExamAdmit}`, '_blank')}>
                              <FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print
                            </button>
                          </div>
                        </div>
                        <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3 border-bottom">
                          <div><span className="fw-semibold">Mark sheets</span><br/><small className="text-muted">Statement of marks</small></div>
                          <div className="d-flex gap-2">
                            <select className="form-select form-select-sm rounded-0" value={selectedExamMark} onChange={(e) => setSelectedExamMark(e.target.value)} style={{ width: "160px" }}>
                              {[...Array(11)].map((_, i) => <option key={i} value={i+1}>{i+1}{i===0?'st':i===1?'nd':i===2?'rd':'th'} Examination</option>)}
                            </select>
                            <button className="btn btn-sm btn-primary fw-bold rounded-0" onClick={() => window.open(`/candidate/documents/sem-mark-sheets?exam=${selectedExamMark}`, '_blank')}>
                              <FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print
                            </button>
                          </div>
                        </div>
                        <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3">
                          <div><span className="fw-semibold">Re-checked mark sheets</span><br/><small className="text-muted">Statement of re-evaluated marks</small></div>
                          <div className="d-flex gap-2">
                            <select className="form-select form-select-sm rounded-0" value={selectedExamRecheckPMS} onChange={(e) => setSelectedExamRecheckPMS(e.target.value)} style={{ width: "160px" }}>
                              {[...Array(11)].map((_, i) => <option key={i} value={i+1}>{i+1}{i===0?'st':i===1?'nd':i===2?'rd':'th'} Examination</option>)}
                            </select>
                            <button className="btn btn-sm btn-primary fw-bold rounded-0" onClick={() => window.open(`/candidate/documents/sem-recheck-pms?exam=${selectedExamRecheckPMS}`, '_blank')}>
                              <FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 3. Final Certificates */}
                    <div className="col-12">
                      <h6 className="fw-bold text-dark bg-light p-2 border-start border-success border-4 mb-3">3. Final Certificate Slips</h6>
                      <div className="list-group list-group-flush border rounded-0">
                        <div className="list-group-item bg-primary-subtle d-flex justify-content-between align-items-center p-3 border-bottom">
                          <div><span className="fw-semibold">MSPC Application Form</span><br/><small className="text-muted">Mark Sheet Cum Provisional Certificate</small></div>
                          <button className="btn btn-sm btn-outline-success fw-bold rounded-0" onClick={() => window.open('/candidate/documents/mspc-application-form', '_blank')}>
                            <FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print
                          </button>
                        </div>
                        <div className="list-group-item bg-primary-subtle d-flex justify-content-between align-items-center p-3">
                          <div><span className="fw-semibold">Diploma Application Form</span><br/><small className="text-muted">Original Diploma Certificate</small></div>
                          <button className="btn btn-sm btn-outline-success fw-bold rounded-0" onClick={() => window.open('/candidate/documents/diploma-application-form', '_blank')}>
                            <FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print
                          </button>
                        </div> 
                      </div>
                    </div>

                    {/* 4. Help & Guidance */}
                    <div className="col-12">
                      <h6 className="fw-bold text-dark bg-light p-2 border-start border-tertiary border-4 mb-3">4. Help & Guidance</h6>
                      <div className="list-group list-group-flush border rounded-0">
                        <div className="list-group-item bg-secondary d-flex justify-content-between align-items-center p-3">
                          <div><span className="fw-bold text-white">Candidate User Manual</span><br/><small className="fw-500 text-white">PDF Guide for Portal Usage</small></div>
                          <button type="button" onClick={() => showToast("Manual will be available soon", "success")} className="btn btn-sm btn-light text-dark fw-semibold rounded-0">
                            <FontAwesomeIcon icon={faBookOpen} className="me-1"/> View Guide
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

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