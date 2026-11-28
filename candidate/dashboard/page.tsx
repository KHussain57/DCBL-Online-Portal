"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faUserPlus,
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
  faBars
} from "@fortawesome/free-solid-svg-icons";

// -----------------------------------------------------------------------------
// Universal Date Formatter (dd mmmm yyyy)
// -----------------------------------------------------------------------------
function formatUniversalDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const s = String(d).trim();
  if (/^\d{1,2}\s+[A-Za-z]+\s+\d{4}$/.test(s)) {
    return s;
  }
  const matchCompact = s.match(/^(\d{1,2})([A-Za-z]{3,9})(\d{4})$/);
  if (matchCompact) {
    const day = matchCompact[1].padStart(2, "0");
    const monStr = matchCompact[2].toLowerCase();
    const year = matchCompact[3];
    const monthMap: Record<string, string> = {
      jan: "January", feb: "February", mar: "March", apr: "April",
      may: "May", jun: "June", jul: "July", aug: "August",
      sep: "September", oct: "October", nov: "November", dec: "December"
    };
    for (const [k, v] of Object.entries(monthMap)) {
      if (monStr.startsWith(k)) {
        return `${day} ${v} ${year}`;
      }
    }
  }
  const dateObj = typeof d === "string" ? new Date(d) : d;
  if (!isNaN(dateObj.getTime())) {
    const day = String(dateObj.getDate()).padStart(2, "0");
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const month = monthNames[dateObj.getMonth()];
    const year = dateObj.getFullYear();
    return `${day} ${month} ${year}`;
  }
  return s;
}

// -----------------------------------------------------------------------------
// Strict Bengali Parsing ("Yes" | "No")
// -----------------------------------------------------------------------------
const parseBengaliStrict = (val: any): "Yes" | "No" => {
  if (val === undefined || val === null) return "No";
  if (val === true) return "Yes";
  if (val === false) return "No";
  const s = String(val).replace(/["']/g, "").trim().toUpperCase();
  if (s === "YES" || s === "Y" || s === "TRUE" || s === "1") return "Yes";
  if (s === "NO" || s === "N" || s === "FALSE" || s === "0") return "No";
  return "No";
};

// -----------------------------------------------------------------------------
// Candidate State Structure
// -----------------------------------------------------------------------------
interface UserProfile {
  arn: string;
  name: string;
  mobile: string;
  email: string;
  dob: string;
  motherName: string;
  fatherName: string;
  gender: string;
  category: string;
  address: string;
  district: string;
  state: string;
  centre: string;
  studyCentre: string;
  examVenue: string;
  hslcYear: string;
  bengaliInClass10: "Yes" | "No";
  session: string;
  batch: string;
  enrolmentDate: string;
  program: string;
  paymentStatus: string;
  classRollNumber: string;
}

export default function CandidateDashboard() {
  const router = useRouter();
  const mainRef = useRef<HTMLDivElement>(null);

  // System & Clock State
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [accountStatus, setAccountStatus] = useState<"PENDING" | "ADMITTED">("ADMITTED");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Master Universal Candidate State
  const [user, setUser] = useState<UserProfile>({
    arn: "DAT25-597",
    name: "ARIF MD YEAMIN CHOWDHURY",
    mobile: "7002916272",
    email: "yeamin9@gmail.com",
    dob: "02 May 1994",
    motherName: "Abeda Begom Chowdhury",
    fatherName: "Nezam Uddin Chowdhury",
    gender: "Male",
    category: "General",
    address: "Vill & P.O. - Sribhumi, Dist - Karimganj, Assam - 788710",
    district: "Sribhumi",
    state: "Assam",
    centre: "SRIBHUMI",
    studyCentre: "SRIBHUMI",
    examVenue: "Rabindrasadan Girls' College, Sribhumi",
    hslcYear: "2010",
    bengaliInClass10: "Yes",
    session: "2025–2026",
    batch: "Batch 9 (DAT25)",
    enrolmentDate: "15 July 2025",
    program: "Diploma in Bengali Language (DCBL)",
    paymentStatus: "Paid (₹1,000)",
    classRollNumber: "10597"
  });

  // Password Change State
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

  // Examination Form State
  const [student, setStudent] = useState<any>(null);
  const [rollNumberInput, setRollNumberInput] = useState("");
  const [rollLookupLoading, setRollLookupLoading] = useState(false);
  const [rollLookupError, setRollLookupError] = useState("");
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
  const [semExamApp, setSemExamApp] = useState<any>(null);

  // Rescrutiny Panel State
  const [rescrutinyPaper, setRescrutinyPaper] = useState("DCBL-101 (Bangla Sahityer Itihas)");
  const [rescrutinyUtr, setRescrutinyUtr] = useState("");
  const [rescrutinySubmitted, setRescrutinySubmitted] = useState(false);

  // Certificate Module State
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

  // Print Hub Selected Exam Indices
  const [selectedExamApp, setSelectedExamApp] = useState("1");
  const [selectedExamAdmit, setSelectedExamAdmit] = useState("1");
  const [selectedExamMark, setSelectedExamMark] = useState("1");
  const [selectedExamRecheckPMS, setSelectedExamRecheckPMS] = useState("1");

  // -------------------------------------------------------------
  // Live Universal Clock
  // -------------------------------------------------------------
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

  // -------------------------------------------------------------
  // Security Captcha Generator
  // -------------------------------------------------------------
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
  }, []);

  // -------------------------------------------------------------
  // Universal Candidate Hydration Engine (For ANY candidate in CSV)
  // -------------------------------------------------------------
  useEffect(() => {
    async function loadCandidate() {
      try {
        let identifier = "";
        let localCandidateData: any = null;

        if (typeof window !== "undefined") {
          const storedArn = localStorage.getItem("candidate_arn");
          const storedUser = localStorage.getItem("dcbl_user") || localStorage.getItem("candidate_user");

          if (storedArn) {
            identifier = storedArn;
          } else if (storedUser) {
            try {
              const u = JSON.parse(storedUser);
              localCandidateData = u;
              identifier = u.arn || u.mobile || u.phone || u.email || u.identifier || "";
            } catch {
              identifier = storedUser;
            }
          }
        }

        // 1. Immediately hydrate with locally cached payload (Zero Blank Screen Delay)
        if (localCandidateData) {
          setUser((prev) => ({
            ...prev,
            arn: localCandidateData.arn || prev.arn,
            name: localCandidateData.name || localCandidateData.fullName || prev.name,
            mobile: localCandidateData.mobile || localCandidateData.phone || prev.mobile,
            email: localCandidateData.email || prev.email,
            dob: formatUniversalDate(localCandidateData.dob || prev.dob),
            motherName: localCandidateData.motherName || localCandidateData.mother || prev.motherName,
            fatherName: localCandidateData.fatherName || localCandidateData.father || prev.fatherName,
            gender: localCandidateData.gender || prev.gender,
            category: localCandidateData.category || prev.category,
            address: localCandidateData.address || prev.address,
            district: localCandidateData.district || localCandidateData.permanentDistrict || localCandidateData.residence_district || prev.district,
            state: localCandidateData.state || localCandidateData.permanentState || localCandidateData.residence_state || prev.state,
            centre: localCandidateData.centre || localCandidateData.examCentre || prev.centre,
            studyCentre: localCandidateData.studyCentre || localCandidateData.centre || prev.studyCentre,
            examVenue: localCandidateData.examVenue || localCandidateData.venue || prev.examVenue,
            hslcYear: String(localCandidateData.hslcYear || localCandidateData.hslc || prev.hslcYear),
            bengaliInClass10: parseBengaliStrict(
              localCandidateData.bengaliInClass10 ??
              localCandidateData.bengali ??
              localCandidateData.studiedBengali ??
              localCandidateData.studiedBengaliInClass10
            ),
            session: localCandidateData.session || prev.session,
            batch: localCandidateData.batch || prev.batch,
            classRollNumber: localCandidateData.classRollNumber || localCandidateData.roll || prev.classRollNumber
          }));
        }

        // 2. Fetch fresh updated profile from the universal profile API
        if (identifier) {
          const url = `/api/candidate/profile?identifier=${encodeURIComponent(identifier)}`;
          const res = await fetch(url);
          if (res.ok) {
            const data = await res.json();
            const c = data.candidate || data.profile || data.user;
            if (c) {
              setUser({
                arn: c.arn || identifier,
                name: c.name || c.fullName || "VERIFIED CANDIDATE",
                mobile: c.mobile || c.phone || "—",
                email: c.email || "—",
                dob: formatUniversalDate(c.dob),
                motherName: c.motherName || c.mother || "—",
                fatherName: c.fatherName || c.father || "—",
                gender: c.gender || "General",
                category: c.category || "General",
                address: c.address || "Permanent Residence on Record",
                district: c.district || c.permanentDistrict || c.residence_district || "Sribhumi",
                state: c.state || c.permanentState || c.residence_state || "Assam",
                centre: c.centre || c.examCentre || "SRIBHUMI",
                studyCentre: c.studyCentre || c.centre || "SRIBHUMI",
                examVenue: c.examVenue || c.venue || "Rabindrasadan Girls' College, Sribhumi",
                hslcYear: String(c.hslcYear || c.hslc || "2010"),
                bengaliInClass10: parseBengaliStrict(
                  c.bengaliInClass10 ?? c.bengali ?? c.studiedBengali ?? c.studiedBengaliInClass10
                ),
                session: c.session || "2025–2026",
                batch: c.batch || "Batch 9 (DAT25)",
                enrolmentDate: c.enrolmentDate || "15 July 2025",
                program: c.program || c.programme || "Diploma in Bengali Language (DCBL)",
                paymentStatus: c.paymentStatus || "Paid (₹1,000)",
                classRollNumber: c.classRollNumber || c.roll || "10597"
              });
            }
          }
        }
      } catch (err) {
        console.warn("[Dashboard Hydration Notice]:", err);
      }
    }

    loadCandidate();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("candidate_arn");
      localStorage.removeItem("dcbl_user");
      localStorage.removeItem("candidate_user");
      localStorage.removeItem("dcbl_token");
      localStorage.removeItem("dcbl_auth_token");
      localStorage.removeItem("dcbl_login_time");
    }
    router.push("/candidate/login");
  };

  // -------------------------------------------------------------
  // Password Validation Checklist Rules
  // -------------------------------------------------------------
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

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (userCaptcha.trim().toUpperCase() !== captchaText.toUpperCase()) {
      setCaptchaError("Security verification text does not match.");
      return;
    }
    setPasswordLoading(true);
    setTimeout(() => {
      setPasswordLoading(false);
      triggerToast("Password updated successfully! Please remember your new password.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setUserCaptcha("");
      refreshCaptcha();
    }, 1000);
  };

  // Examination actions
  const totalCalculatedFee = examType === "REGULAR" ? 600 : examType === "BOTH" ? 1000 : (arrearsPapers.length * 200 || 400);
  const isReadyForReview = paymentUtr.trim().length > 0 && payDay.trim().length > 0 && payMonth.trim().length > 0 && payYear.trim().length === 4 && declarationChecked;

  const handleFetchStudentByRoll = () => {
    if (!rollNumberInput.trim()) return;
    setRollLookupLoading(true);
    setRollLookupError("");
    setTimeout(() => {
      setRollLookupLoading(false);
      setStudent({
        fullName: user.name,
        classRollNumber: rollNumberInput.trim(),
        centre: user.centre,
      });
    }, 600);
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
      setExamStep(3);
      triggerToast("Examination Application submitted successfully!");
    }, 800);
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
          eligibilityData: { yearOfPassing: "2025", grade: "A (First Division)" },
          alreadyIssued: false,
          hasApplied: false,
        },
        diploma: {
          isEligible: true,
          eligibilityData: { yearOfPassing: "2025", grade: "A (First Division)" },
          alreadyIssued: false,
          hasApplied: false,
        },
      });
    }, 600);
  };

  const handleSubmitCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    setCertSubmitting(true);
    setTimeout(() => {
      setCertSubmitting(false);
      triggerToast("Certificate Application submitted successfully!");
      setCertificateSubTab("status");
    }, 800);
  };

  // Navigation Items
  const navMenuItems = [
    { id: "dashboard", label: "Dashboard", icon: faClipboardList },
    { id: "my_profile", label: "Registration", icon: faUserPlus },
    { id: "applications", label: "Admission", icon: faFileAlt },
    { id: "academics", label: "Academics", icon: faBookOpen },
    { id: "sem_exam", label: "Examinations", icon: faClipboardCheck },
    { id: "sem_exam_results", label: "Results", icon: faGraduationCap },
    { id: "rescrutiny", label: "Re-checking", icon: faSearch },
    { id: "certificate", label: "Certificates", icon: faCertificate },
    { id: "printhub", label: "Print Hub", icon: faPrint },
  ];

  const pageTitleMap: Record<string, string> = {
    dashboard: "Candidate Dashboard",
    admission_form: "Online Admission Application",
    my_profile: "Record of Registration for Admission",
    applications: "Registration for Admission",
    academics: "Academic Resources & Study Materials",
    sem_exam: "Semester Examination Application",
    sem_exam_results: "Semester Examination Results",
    rescrutiny: "Re-scrutiny / Re-checking Module",
    certificate: "Certificate Application Module",
    printhub: "Print Hub Dashboard",
  };

  return (
    <div className="min-vh-100 d-flex flex-column bg-light" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 9999, maxWidth: "380px" }}>
          <div className="alert alert-success alert-dismissible fade show shadow-lg border-0 d-flex align-items-center mb-0" role="alert">
            <FontAwesomeIcon icon={faCheckCircle} className="text-success fs-4 me-3" />
            <div>
              <strong>Action Completed</strong>
              <div className="small">{toastMessage}</div>
            </div>
            <button type="button" className="btn-close" onClick={() => setToastMessage(null)}></button>
          </div>
        </div>
      )}

      {/* =========================================================================
          1. TOP BAR (Exact User Design & Color Spec)
      ========================================================================= */}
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

      {/* =========================================================================
          2. STICKY HEADER (Exact User Design with Centered Brand PNG & Mobile Toggle)
      ========================================================================= */}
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

      {/* =========================================================================
          MOBILE OFFCANVAS DRAWER
      ========================================================================= */}
      {mobileMenuOpen && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-md-none" style={{ zIndex: 1050 }}>
          <div
            className="position-absolute top-0 start-0 w-100 h-100 bg-dark opacity-50"
            onClick={() => setMobileMenuOpen(false)}
          ></div>
          <div
            className="position-absolute top-0 start-0 bg-white h-100 p-3 shadow-lg d-flex flex-column"
            style={{ width: "280px" }}
          >
            <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
              <h6 className="fw-bold mb-0 text-dark">Portal Navigation</h6>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-close"
                aria-label="Close"
              ></button>
            </div>
            <div className="p-2 border rounded bg-light mb-3">
              <div className="fw-bold text-dark small text-truncate">{user.name}</div>
              <div className="text-muted font-monospace" style={{ fontSize: "11px" }}>
                {user.arn}
              </div>
            </div>
            <nav className="nav flex-column gap-1 flex-grow-1 overflow-auto">
              {navMenuItems.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`btn text-start d-flex align-items-center gap-2 px-3 py-2 rounded-0 border-0 fw-semibold ${
                    activeTab === tab.id ? "btn-primary text-white" : "btn-light text-dark"
                  }`}
                  style={{ fontSize: "13px" }}
                >
                  <FontAwesomeIcon icon={tab.icon} style={{ width: "16px" }} />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
            <div className="pt-2 border-top mt-auto">
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-outline-danger btn-sm w-100 fw-bold rounded-0"
              >
                <FontAwesomeIcon icon={faSignOutAlt} className="me-2" /> Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          3. MAIN BODY (Sidebar Navigation + Dynamic Content Area)
      ========================================================================= */}
      <div className="d-flex flex-grow-1">

        {/* SIDEBAR NAVIGATION (Desktop 260px) */}
        <aside
          className="bg-black text-white d-none d-md-flex flex-column justify-content-between flex-shrink-0"
          style={{ width: "260px", zIndex: 1015, minHeight: "100%" }}
        >
          <div className="p-0">
            <div className="p-3 border-bottom border-secondary text-center" style={{ backgroundColor: "#15181e" }}>
              <div
                className="rounded-circle bg-warning text-dark fw-bold d-inline-flex align-items-center justify-content-center mb-2 shadow"
                style={{ width: "52px", height: "52px", fontSize: "1.3rem" }}
              >
                {user.name.charAt(0)}
              </div>
              <div className="fw-bold text-truncate text-white px-2 small" title={user.name}>
                {user.name}
              </div>
              <div className="badge bg-primary text-white font-monospace mt-1" style={{ fontSize: "11px" }}>
                {user.arn}
              </div>
            </div>

            <nav className="nav flex-column p-2 gap-1 flex-grow-1">
              {navMenuItems.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`btn text-start d-flex align-items-center gap-2 px-3 py-2 rounded-0 border-0 ${
                    activeTab === tab.id
                      ? "btn-primary text-white fw-bold shadow-sm"
                      : "btn-transparent text-white fw-normal"
                  }`}
                  style={{ fontSize: "13px" }}
                >
                  <FontAwesomeIcon
                    icon={tab.icon}
                    style={{ width: "16px", color: activeTab === tab.id ? "#ffffff" : "#94a3b8" }}
                  />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-3 border-top border-secondary text-center small text-white-50" style={{ backgroundColor: "#15181e" }}>
            <div className="text-white fw-semibold">Distance Education Centre</div>
            <div style={{ fontSize: "11px" }}>Barak Banga Sahitya Sammelan</div>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline-light btn-sm w-100 fw-bold mt-2"
            >
              <FontAwesomeIcon icon={faSignOutAlt} className="me-1" /> Logout
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main ref={mainRef} className="d-flex flex-column flex-grow-1 overflow-auto bg-light">
          
          {/* Steel Blue Content Top Bar */}
          <div
            className="d-flex justify-content-between align-items-center p-3 text-white shadow-sm flex-wrap gap-2"
            style={{ backgroundColor: "var(--dcbl-steel-blue, #224263)" }}
          >
            <h4 className="mb-0 fw-bold">{pageTitleMap[activeTab] || "Candidate Dashboard"}</h4>

            {/* View Mode Switcher */}
            <div className="d-flex align-items-center gap-2 bg-light p-1 rounded-pill border ms-auto me-3">
              <small className="text-muted ms-2 fw-semibold" style={{ fontSize: "0.75rem" }}>
                Portal View:
              </small>
              <button
                className={`btn btn-sm rounded-pill px-2 py-0 ${
                  accountStatus === "PENDING" ? "btn-warning text-dark fw-bold" : "btn-light text-muted"
                }`}
                onClick={() => setAccountStatus("PENDING")}
                style={{ fontSize: "0.75rem" }}
              >
                Pending
              </button>
              <button
                className={`btn btn-sm rounded-pill px-2 py-0 ${
                  accountStatus === "ADMITTED" ? "btn-success text-white fw-bold" : "btn-light text-muted"
                }`}
                onClick={() => setAccountStatus("ADMITTED")}
                style={{ fontSize: "0.75rem" }}
              >
                Admitted
              </button>
            </div>

            <div className="text-end small">
              <div className="fw-bold text-truncate" style={{ maxWidth: "160px" }}>
                {user.name}
              </div>
              <div className="text-white-50">{user.mobile}</div>
            </div>
          </div>

          <div className="p-3 p-md-4 d-flex justify-content-center">
            <div className="w-100" style={{ maxWidth: "880px" }}>

              {/* =========================================================
                  TAB 1: DASHBOARD
              ========================================================= */}
              {activeTab === "dashboard" && (
                <>
                  {/* DCBL Admission Card */}
                  <div className="card border-0 shadow-sm rounded-0 mb-4 bg-white">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
                        <div className="text-primary">
                          <FontAwesomeIcon icon={faClipboardList} style={{ fontSize: "24px" }} />
                        </div>
                        <h5 className="fw-bold text-dark mb-0">DCBL Admission</h5>
                      </div>
                      <p className="small fw-semibold text-dark mb-2">
                        Registration for Admission to DCBL Programme (Session {user.session})
                      </p>
                      <span className="badge bg-light text-secondary border px-3 py-2 rounded-pill mb-2">
                        <FontAwesomeIcon icon={faLock} className="me-1 text-success" /> Registration Form Submitted (Verified)
                      </span>
                      <div className="pt-2 border-top mt-2">
                        <div className="d-flex align-items-center gap-2">
                          <button
                            type="button"
                            onClick={() => window.open("/candidate/documents/dat-admit-card", "_blank")}
                            className="btn btn-success btn-sm fw-bold px-3 py-2 rounded-0"
                          >
                            <FontAwesomeIcon icon={faDownload} className="me-1" /> Download Admit Card
                          </button>
                          <small className="text-muted d-none d-sm-block">
                            DAT-2025 Admission Test Admit Card (ARN: {user.arn})
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* DCBL Academics Card */}
                  <div className="card border-0 shadow-sm rounded-0 mb-4 bg-white">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
                        <div className="text-info">
                          <FontAwesomeIcon icon={faBook} style={{ fontSize: "24px" }} />
                        </div>
                        <h5 className="fw-bold text-dark mb-0">DCBL Academics</h5>
                      </div>
                      <p className="small fw-normal text-muted mb-3">
                        Each item in this section is linked to its corresponding official resource on <i>barakbanga.in</i>.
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
                        ].map((link) => (
                          <div className="col-sm-4 col-md-4 col-lg-3" key={link.name}>
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-outline-secondary w-100 d-flex align-items-center gap-2 text-start p-2 shadow-sm rounded-0"
                            >
                              <FontAwesomeIcon icon={link.icon} className="text-primary" />
                              <span className="small fw-bold text-dark" style={{ fontSize: "11px" }}>
                                {link.name}
                              </span>
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* DCBL Examinations Card */}
                  <div className="card border-0 shadow-sm rounded-0 mb-4 bg-white">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
                        <div className="text-warning">
                          <FontAwesomeIcon icon={faFileAlt} style={{ fontSize: "24px" }} />
                        </div>
                        <h5 className="fw-bold text-dark mb-0">DCBL Examinations</h5>
                      </div>
                      <p className="small fw-semibold text-dark mb-1">Application for DCBL Semester Examination(s)</p>
                      <button
                        type="button"
                        onClick={() => setActiveTab("sem_exam")}
                        className="btn btn-link fw-bold text-dark p-0 mb-2 text-start text-decoration-none fs-6"
                      >
                        Semester Examination Portal <FontAwesomeIcon icon={faArrowRight} className="text-success ms-1 small" />
                      </button>
                      <div className="pt-2 border-top mt-2">
                        <small className="text-muted fst-italic">
                          Admit Card(s) will be available immediately after submitting the Examination Form.
                        </small>
                      </div>
                    </div>
                  </div>

                  {/* DCBL Certificates Card */}
                  <div className="card border-0 shadow-sm rounded-0 mb-4 bg-white">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
                        <div className="text-warning" style={{ color: "#ffd700" }}>
                          <FontAwesomeIcon icon={faCertificate} style={{ fontSize: "24px" }} />
                        </div>
                        <h5 className="fw-bold text-dark mb-0">DCBL Certificates</h5>
                      </div>
                      <p className="small fw-semibold text-dark mb-2">
                        Application for Mark Sheet (MSPC) and Diploma Certificates
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("certificate");
                          setCertificateSubTab("check");
                        }}
                        className="btn btn-link fw-bold text-dark p-0 fs-6 text-decoration-none"
                      >
                        Certificate Module Dashboard &rarr;
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* =========================================================
                  TAB 2: REGISTRATION / MY PROFILE (Full Universal Particulars)
              ========================================================= */}
              {activeTab === "my_profile" && (
                <div className="d-flex flex-column gap-4">
                  <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                    <div className="row g-3 bg-light rounded-0 mb-1 py-2 align-items-center">
                      <h5 className="col-12 col-md-7 fw-bold text-dark text-start border-bottom pb-2 mb-2 mb-md-0">
                        <FontAwesomeIcon icon={faClipboardList} className="text-primary me-2" />
                        Record of Registration for Admission
                      </h5>
                      <h6 className="col-12 col-md-5 fw-semibold text-dark text-md-end border-bottom pb-2 mb-2 mb-md-0">
                        <a href="#change-password-card" className="text-decoration-none text-dark">
                          <FontAwesomeIcon icon={faKey} className="text-warning me-2" />
                          <u>Change Password</u>
                          <FontAwesomeIcon icon={faSquareCaretDown} className="text-dark ms-2" />
                        </a>
                      </h6>
                    </div>

                    {/* Programme & Registration Summary */}
                    <div className="row px-3 bg-light rounded-0 mb-4 border">
                      <div className="col-12">
                        <div className="row">
                          <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">
                            Programme:
                          </div>
                          <div className="col-12 col-md-7 fs-6 fw-bold text-dark text-start mt-2">
                            {user.program}
                          </div>
                          <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">
                            Academic Session:
                          </div>
                          <div className="col-12 col-md-7 fs-6 fw-normal text-dark text-start mt-2">
                            {user.session}
                          </div>
                          <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">
                            Batch Reference:
                          </div>
                          <div className="col-12 col-md-7 fs-6 fw-normal text-dark text-start mt-2">
                            {user.batch}
                          </div>
                          <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">
                            Admission Registration Number (ARN):
                          </div>
                          <div className="col-12 col-md-7 fs-6 fw-bold font-monospace text-primary text-start mt-2">
                            {user.arn}
                          </div>
                          <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2 mb-3">
                            Class Roll Number (CRN):
                          </div>
                          <div className="col-12 col-md-7 fs-6 fw-normal text-dark text-start mt-2 mb-3">
                            {accountStatus === "ADMITTED" ? (
                              <code className="text-primary fs-6">{user.classRollNumber || "10597"}</code>
                            ) : (
                              <span className="badge bg-warning text-dark fw-normal rounded-0">Pending Verification</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Basic Personal Particulars */}
                    <div className="row px-3 bg-light rounded-0 mb-4 border">
                      <div className="col-12">
                        <div className="row">
                          <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">
                            Full Candidate Name:
                          </div>
                          <div className="col-12 col-md-7 fs-6 fw-bold text-dark text-start mt-2">
                            {user.name}
                          </div>
                          <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">
                            Date of Birth:
                          </div>
                          <div className="col-12 col-md-7 fs-6 fw-normal text-dark text-start mt-2">
                            {formatUniversalDate(user.dob)}
                          </div>
                          <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2">
                            Mother&apos;s Name:
                          </div>
                          <div className="col-12 col-md-7 fs-6 fw-normal text-dark text-start mt-2">
                            {user.motherName}
                          </div>
                          <div className="col-12 col-md-5 text-muted d-block text-start fs-6 fw-semibold mt-2 mb-3">
                            Father&apos;s Name:
                          </div>
                          <div className="col-12 col-md-7 fs-6 fw-normal text-dark text-start mt-2 mb-3">
                            {user.fatherName}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 2-BOX DETAILED PARTICULARS GRID */}
                    <div className="row g-3">
                      {/* BOX 1: Identity & Contact Details with Explicit Residence District & State */}
                      <div className="col-12 col-md-6">
                        <div className="border p-3 bg-light rounded-0 h-100">
                          <div className="d-flex flex-column gap-2 small">
                            <div>
                              <span className="text-muted d-block text-start fs-6 fw-normal mt-2">
                                Registered Mobile Number:
                              </span>
                              <span className="fs-6 fw-bold text-dark text-start font-monospace">
                                +91 {user.mobile}
                              </span>
                            </div>
                            <div>
                              <span className="text-muted d-block text-start fs-6 fw-normal mt-2">
                                Registered Email ID:
                              </span>
                              <span className="fs-6 fw-bold text-dark text-start">{user.email}</span>
                            </div>
                            <div>
                              <span className="text-muted d-block text-start fs-6 fw-semibold mt-2">
                                Permanent Residence
                              </span>
                              <span className="text-muted d-block text-start fs-6 fw-normal mt-0">
                                District:
                              </span>
                              <span className="fs-6 fw-bold text-primary text-start">
                                {user.district || "Sribhumi"}
                              </span>
                              <span className="text-muted d-block text-start fs-6 fw-normal mt-0">
                                State:
                              </span>
                              <span className="fs-6 fw-bold text-primary text-start">
                                {user.state || "Assam"}
                              </span>
                              <span className="text-muted d-block text-start fs-6 fw-normal mt-0">
                                Address:
                              </span>
                              <span className="fs-6 fw-normal text-dark text-start">{user.address}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* BOX 2: Academic & DAT Details */}
                      <div className="col-12 col-md-6">
                        <div className="border p-3 bg-light rounded-0 h-100">
                          <div className="d-flex flex-column gap-2 small">
                            <div>
                              <span className="text-muted d-block text-start fs-6 fw-normal mt-2">
                                HSLC Passing Year:
                              </span>
                              <span className="fs-6 fw-bold text-dark text-start font-monospace">
                                {user.hslcYear}
                              </span>
                            </div>
                            <div>
                              <span className="text-muted d-block text-start fs-6 fw-normal mt-2">
                                Studied Bengali in Class 10 (HSLC):
                              </span>
                              <span
                                className={`fw-bold fs-6 badge px-3 py-1 ${
                                  user.bengaliInClass10 === "Yes" ? "bg-success" : "bg-secondary"
                                }`}
                              >
                                {user.bengaliInClass10}
                              </span>
                            </div>
                            <div>
                              <span className="text-danger d-block text-start fs-6 fw-semibold mt-2">
                                DCBL Admission Test (DAT)
                              </span>
                              <span className="text-muted d-block text-start fs-6 fw-normal mt-0">
                                Centre:
                              </span>
                              <span className="fs-6 fw-bold text-dark text-start">{user.centre}</span>
                              <span className="text-muted d-block text-start fs-6 fw-normal mt-0">
                                Venue:
                              </span>
                              <span className="fs-6 fw-bold text-dark text-start">{user.examVenue}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* CHANGE PASSWORD CARD */}
                    <div className="card border-0 shadow-sm rounded-0 bg-white p-4 mt-4" id="change-password-card">
                      <h5 className="fw-bold text-dark border-bottom pb-2 mb-3">
                        <FontAwesomeIcon icon={faKey} className="text-warning me-2" /> Change Password
                      </h5>
                      <form onSubmit={handleChangePassword} className="d-flex flex-column gap-3">
                        <div>
                          <label className="form-label fw-bold small text-dark">Current Password *</label>
                          <div className="input-group">
                            <span className="input-group-text bg-light border-secondary border-opacity-25 rounded-0">
                              <FontAwesomeIcon icon={faLock} className="text-secondary" />
                            </span>
                            <input
                              type={showCurrentPassword ? "text" : "password"}
                              placeholder="Enter current password (or DOB e.g. 02May1994)"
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

                            {/* Live Checklist */}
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
                                className={`form-control rounded-0 ${
                                  confirmPassword.length > 0 && newPassword !== confirmPassword
                                    ? "is-invalid"
                                    : confirmPassword.length > 0 && passValidation.isValid && newPassword === confirmPassword
                                    ? "is-valid"
                                    : ""
                                }`}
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

                        {/* Security Captcha Challenge */}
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
                                  backgroundImage:
                                    "repeating-linear-gradient(45deg, transparent, transparent 10px, #e2e8f0 10px, #e2e8f0 20px)",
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
                                className={`form-control flex-grow-1 py-2 rounded-0 ${
                                  captchaError ? "is-invalid" : ""
                                }`}
                                placeholder="Letters are case-sensitive"
                                value={userCaptcha}
                                onChange={(e) => {
                                  setUserCaptcha(e.target.value);
                                  setCaptchaError("");
                                }}
                                required
                              />
                            </div>
                            {captchaError && <div className="text-danger small mt-1">{captchaError}</div>}
                          </div>
                        </div>

                        <div className="mt-4 text-center d-flex flex-column align-items-center gap-3">
                          <button
                            type="submit"
                            className={`btn btn-lg fw-bold px-5 py-2 rounded-0 ${
                              passValidation.isValid && userCaptcha.trim().length > 0 && currentPassword.trim().length > 0
                                ? "btn-primary shadow-sm"
                                : "btn-secondary opacity-75"
                            }`}
                            disabled={
                              passwordLoading ||
                              !passValidation.isValid ||
                              !userCaptcha.trim() ||
                              !currentPassword.trim()
                            }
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
                </div>
              )}

              {/* =========================================================
                  TAB 3: ADMISSION APPLICATIONS
              ========================================================= */}
              {activeTab === "applications" && (
                <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                  <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-4">
                    <FontAwesomeIcon icon={faClipboardList} className="text-primary fs-4" />
                    <div>
                      <h5 className="fw-bold text-dark mb-0">DCBL Admission Registration</h5>
                      <small className="text-muted">Diploma Course in Bengali Language (DCBL)</small>
                    </div>
                  </div>

                  <div className="border rounded-0 p-3 mb-3 bg-light">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2 border-bottom">
                      <div>
                        <span className="badge bg-secondary rounded-0 me-2">Application #1</span>
                        <span className="badge bg-success rounded-0">SUBMITTED (VERIFIED)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => window.open("/candidate/documents/dat-admit-card", "_blank")}
                        className="btn btn-sm btn-success rounded-0 fw-bold px-3 py-2"
                      >
                        <FontAwesomeIcon icon={faDownload} className="me-1" /> Download DAT Admit Card
                      </button>
                    </div>
                    <div className="row g-2 small">
                      <div className="col-sm-4">
                        <span className="text-muted d-block">Registration Number:</span>
                        <span className="fw-bold font-monospace text-dark fs-6">{user.arn}</span>
                      </div>
                      <div className="col-sm-4">
                        <span className="text-muted d-block">Candidate Name:</span>
                        <span className="fw-bold text-dark">{user.name}</span>
                      </div>
                      <div className="col-sm-4">
                        <span className="text-muted d-block">Exam Centre:</span>
                        <span className="fw-bold text-dark">{user.centre}</span>
                      </div>
                      <div className="col-sm-4">
                        <span className="text-muted d-block">HSLC Bengali Status:</span>
                        <span className={`fw-bold ${user.bengaliInClass10 === "Yes" ? "text-success" : "text-danger"}`}>
                          {user.bengaliInClass10}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* =========================================================
                  TAB 4: ACADEMICS
              ========================================================= */}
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
                      ].map((item) => (
                        <div className="col-md-6" key={item.name}>
                          <div className="card h-100 border p-3 rounded-0 bg-light">
                            <div className="d-flex align-items-start gap-3">
                              <div className="p-2 bg-white border text-primary">
                                <FontAwesomeIcon icon={item.icon} className="fs-5" />
                              </div>
                              <div className="flex-grow-1">
                                <h6 className="fw-bold text-dark mb-1">{item.name}</h6>
                                <p className="small text-muted mb-2" style={{ fontSize: "12px" }}>
                                  {item.desc}
                                </p>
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

              {/* =========================================================
                  TAB 5: SEMESTER EXAMINATIONS
              ========================================================= */}
              {activeTab === "sem_exam" && (
                <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                  <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-3">
                    <FontAwesomeIcon icon={faFileAlt} className="text-warning fs-4" />
                    <div>
                      <h5 className="fw-bold text-dark mb-0">DCBL Semester Examination Form</h5>
                      <small className="text-muted">DCBL 1st &amp; 2nd Semester Examinations</small>
                    </div>
                  </div>

                  {!student ? (
                    <div>
                      <p className="small text-muted mb-3">
                        Please enter your Class Roll Number to retrieve your student profile and fill the examination form.
                      </p>
                      <div className="row g-2 align-items-end" style={{ maxWidth: "480px" }}>
                        <div className="col-sm-5">
                          <label className="form-label fw-bold small text-dark">Class Roll Number *</label>
                          <input
                            type="text"
                            className="form-control rounded-0 font-monospace"
                            placeholder="e.g. 10597"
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
                          <h6 className="fw-bold text-dark mb-0">
                            {student.fullName} (Roll: {student.classRollNumber})
                          </h6>
                        </div>
                        {!semExamApp && (
                          <button
                            type="button"
                            onClick={() => setStudent(null)}
                            className="btn btn-sm btn-outline-secondary rounded-0"
                          >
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
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("sem_exam_results")}
                            className="btn btn-primary btn-sm fw-bold px-3 py-2 rounded-0"
                          >
                            <FontAwesomeIcon icon={faGraduationCap} className="me-1" /> View Semester Results
                          </button>
                        </div>
                      ) : examStep === 1 ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            setExamStep(2);
                          }}
                          className="d-flex flex-column gap-3"
                        >
                          <div>
                            <label className="form-label fw-bold small text-dark">Select Examination Category *</label>
                            <div className="d-flex flex-wrap gap-3">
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
                            </div>
                          </div>

                          <div className="row g-3">
                            <div className="col-md-6">
                              <label className="form-label fw-bold small text-dark">Examination Centre *</label>
                              <select
                                className="form-select rounded-0"
                                value={examCentreRegular}
                                onChange={(e) => setExamCentreRegular(e.target.value)}
                              >
                                <option value="SILCHAR">Silchar Centre (Radhamadhab College)</option>
                                <option value="SRIBHUMI">Sribhumi Centre (Rabindrasadan Girls&apos; College)</option>
                                <option value="HAILAKANDI">Hailakandi Centre (Srikishan Sarda College)</option>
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
                                <input
                                  type="text"
                                  placeholder="DD"
                                  maxLength={2}
                                  className="form-control rounded-0 text-center"
                                  value={payDay}
                                  onChange={(e) => setPayDay(e.target.value)}
                                  required
                                />
                                <input
                                  type="text"
                                  placeholder="MM"
                                  maxLength={2}
                                  className="form-control rounded-0 text-center"
                                  value={payMonth}
                                  onChange={(e) => setPayMonth(e.target.value)}
                                  required
                                />
                                <input
                                  type="text"
                                  placeholder="YYYY"
                                  maxLength={4}
                                  className="form-control rounded-0 text-center"
                                  value={payYear}
                                  onChange={(e) => setPayYear(e.target.value)}
                                  required
                                />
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
                          <div className="bg-light p-3 border mb-3 small">
                            <div className="row py-1 border-bottom">
                              <div className="col-sm-5 text-muted">Candidate Name:</div>
                              <div className="col-sm-7 fw-bold text-dark">{student.fullName}</div>
                            </div>
                            <div className="row py-1 border-bottom">
                              <div className="col-sm-5 text-muted">Class Roll Number:</div>
                              <div className="col-sm-7 fw-bold text-dark">{student.classRollNumber}</div>
                            </div>
                            <div className="row py-1 border-bottom">
                              <div className="col-sm-5 text-muted">Examination Centre:</div>
                              <div className="col-sm-7 fw-bold text-dark">{examCentreRegular}</div>
                            </div>
                            <div className="row py-1 border-bottom">
                              <div className="col-sm-5 text-muted">Total Fee:</div>
                              <div className="col-sm-7 fw-bold text-success font-monospace">₹{totalCalculatedFee}</div>
                            </div>
                            <div className="row py-1 border-bottom">
                              <div className="col-sm-5 text-muted">Payment UTR:</div>
                              <div className="col-sm-7 fw-bold text-dark font-monospace">{paymentUtr}</div>
                            </div>
                          </div>
                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              onClick={() => setExamStep(1)}
                              className="btn btn-outline-secondary rounded-0 px-3 py-2 fw-bold"
                            >
                              Back to Edit
                            </button>
                            <button
                              type="button"
                              onClick={handleSubmitExamForm}
                              disabled={submitting}
                              className="btn btn-success rounded-0 px-4 py-2 fw-bold"
                            >
                              {submitting ? (
                                <>
                                  <FontAwesomeIcon icon={faSpinner} spin className="me-2" /> Submitting...
                                </>
                              ) : (
                                "Confirm & Submit"
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* =========================================================
                  TAB 6: RESULTS & MARKSHEET
              ========================================================= */}
              {activeTab === "sem_exam_results" && (
                <div className="card border-0 shadow-sm rounded-0 mb-4 bg-white p-4">
                  <div className="d-flex align-items-center justify-content-between border-bottom pb-3 mb-4">
                    <div className="d-flex align-items-center gap-2">
                      <FontAwesomeIcon icon={faGraduationCap} className="text-success fs-4" />
                      <div>
                        <h5 className="fw-bold text-dark mb-0">DCBL Examination Results</h5>
                        <small className="text-muted">Official Statement of Marks (Session {user.session})</small>
                      </div>
                    </div>
                    <button
                      onClick={() => triggerToast("Provisional Mark Sheet downloaded.")}
                      className="btn btn-outline-primary btn-sm rounded-0 fw-bold d-flex align-items-center gap-1"
                    >
                      <FontAwesomeIcon icon={faDownload} />
                      <span>Download Marksheet</span>
                    </button>
                  </div>

                  <div className="table-responsive">
                    <table className="table table-bordered align-middle text-center small mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Paper Code</th>
                          <th className="text-start">Paper Title</th>
                          <th>Full Marks</th>
                          <th>Pass Marks</th>
                          <th>Marks Obtained</th>
                          <th>Result</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="fw-bold font-monospace">DCBL-101</td>
                          <td className="text-start">Bangla Sahityer Itihas (Prachin O Madhyayug)</td>
                          <td>100</td>
                          <td>30</td>
                          <td className="fw-bold font-monospace text-success">74</td>
                          <td><span className="badge bg-success">PASS</span></td>
                        </tr>
                        <tr>
                          <td className="fw-bold font-monospace">DCBL-102</td>
                          <td className="text-start">Kabita O Natak</td>
                          <td>100</td>
                          <td>30</td>
                          <td className="fw-bold font-monospace text-success">68</td>
                          <td><span className="badge bg-success">PASS</span></td>
                        </tr>
                        <tr>
                          <td className="fw-bold font-monospace">DCBL-103</td>
                          <td className="text-start">Katha Sahitya O Prabandha</td>
                          <td>100</td>
                          <td>30</td>
                          <td className="fw-bold font-monospace text-success">82</td>
                          <td><span className="badge bg-success">PASS</span></td>
                        </tr>
                        <tr>
                          <td className="fw-bold font-monospace">DCBL-104</td>
                          <td className="text-start">Byakaran O Nirmiti</td>
                          <td>100</td>
                          <td>30</td>
                          <td className="fw-bold font-monospace text-success">76</td>
                          <td><span className="badge bg-success">PASS</span></td>
                        </tr>
                      </tbody>
                      <tfoot className="table-light fw-bold">
                        <tr>
                          <td colSpan={2} className="text-end">Aggregate Total:</td>
                          <td>400</td>
                          <td>120</td>
                          <td className="text-success font-monospace">300 / 400 (75%)</td>
                          <td><span className="badge bg-primary">FIRST DIVISION</span></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              )}

              {/* =========================================================
                  TAB 7: RESCRUTINY / RE-CHECKING
              ========================================================= */}
              {activeTab === "rescrutiny" && (
                <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                  <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-3">
                    <FontAwesomeIcon icon={faSearch} className="text-primary fs-4" />
                    <div>
                      <h5 className="fw-bold text-dark mb-0">Re-scrutiny / Re-checking Module</h5>
                      <small className="text-muted">Request re-evaluation of evaluated answer scripts</small>
                    </div>
                  </div>

                  {rescrutinySubmitted ? (
                    <div className="alert alert-success d-flex align-items-center gap-3 p-4 rounded-0">
                      <FontAwesomeIcon icon={faCheckCircle} className="fs-2 text-success" />
                      <div>
                        <h5 className="alert-heading fw-bold mb-1">Rescrutiny Request Acknowledged</h5>
                        <p className="mb-0 small">
                          Your request for <strong>{rescrutinyPaper}</strong> has been logged with SBI Collect UTR{" "}
                          <strong>{rescrutinyUtr}</strong>. Re-checked marksheet will be published within 21 working days.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-light p-4 rounded-0 border">
                      <div className="row g-3 mb-3">
                        <div className="col-md-6">
                          <label className="form-label fw-semibold text-dark small">Select Paper for Rescrutiny</label>
                          <select
                            className="form-select rounded-0"
                            value={rescrutinyPaper}
                            onChange={(e) => setRescrutinyPaper(e.target.value)}
                          >
                            <option value="DCBL-101 (Bangla Sahityer Itihas)">DCBL-101 (Bangla Sahityer Itihas)</option>
                            <option value="DCBL-102 (Kabita O Natak)">DCBL-102 (Kabita O Natak)</option>
                            <option value="DCBL-103 (Katha Sahitya O Prabandha)">DCBL-103 (Katha Sahitya O Prabandha)</option>
                            <option value="DCBL-104 (Byakaran O Nirmiti)">DCBL-104 (Byakaran O Nirmiti)</option>
                          </select>
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold text-dark small">Rescrutiny Fee</label>
                          <input type="text" className="form-control rounded-0" value="₹200.00 per paper" disabled />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold text-dark small">SBI Collect Ref / UTR No *</label>
                          <input
                            type="text"
                            className="form-control rounded-0 font-monospace"
                            placeholder="Enter UTR reference"
                            value={rescrutinyUtr}
                            onChange={(e) => setRescrutinyUtr(e.target.value)}
                            required
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          if (!rescrutinyUtr) {
                            alert("Please enter payment UTR number.");
                            return;
                          }
                          setRescrutinySubmitted(true);
                          triggerToast("Rescrutiny request submitted.");
                        }}
                        className="btn btn-warning text-dark fw-bold px-4 rounded-0"
                      >
                        <FontAwesomeIcon icon={faSearch} className="me-2" /> Submit Rescrutiny Request
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* =========================================================
                  TAB 8: CERTIFICATES
              ========================================================= */}
              {activeTab === "certificate" && (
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
                            onClick={handleCheckEligibility}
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
                                <span className="badge bg-success rounded-0 mb-2">ELIGIBLE</span>
                                <div className="small text-muted">
                                  <div>Grade: <strong>A (First Division)</strong></div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setTargetCertType("MSPC");
                                  setCertificateSubTab("apply");
                                }}
                                className="btn btn-sm btn-primary rounded-0 fw-bold mt-3"
                              >
                                Apply for MSPC (₹150)
                              </button>
                            </div>
                          </div>

                          <div className="col-md-6">
                            <div className="border p-3 rounded-0 bg-light h-100 d-flex flex-column justify-content-between">
                              <div>
                                <h6 className="fw-bold text-dark">Diploma Certificate</h6>
                                <p className="small text-muted mb-2">Original Diploma Award Document</p>
                                <span className="badge bg-success rounded-0 mb-2">ELIGIBLE</span>
                                <div className="small text-muted">
                                  <div>Grade: <strong>A (First Division)</strong></div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setTargetCertType("DIPLOMA");
                                  setCertificateSubTab("apply");
                                }}
                                className="btn btn-sm btn-primary rounded-0 fw-bold mt-3"
                              >
                                Apply for Diploma (₹250)
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {certificateSubTab === "apply" && (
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
                            />
                            <label className="form-check-label small fw-bold" htmlFor="certMSPC">
                              MSPC (₹150)
                            </label>
                          </div>
                          <div className="form-check">
                            <input
                              type="radio"
                              className="form-check-input"
                              id="certDIPLOMA"
                              name="certType"
                              checked={targetCertType === "DIPLOMA"}
                              onChange={() => setTargetCertType("DIPLOMA")}
                            />
                            <label className="form-check-label small fw-bold" htmlFor="certDIPLOMA">
                              Diploma Certificate (₹250)
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="row g-2">
                        <div className="col-sm-6">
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

                      <button
                        type="submit"
                        disabled={certSubmitting || !certDeclChecked || !certPaymentUtr}
                        className="btn btn-success rounded-0 fw-bold px-4 py-2"
                      >
                        {certSubmitting ? (
                          <>
                            <FontAwesomeIcon icon={faSpinner} spin className="me-2" /> Submitting...
                          </>
                        ) : (
                          "Submit Certificate Application"
                        )}
                      </button>
                    </form>
                  )}

                  {certificateSubTab === "status" && (
                    <div className="text-center py-4 text-muted small bg-light border">
                      Applications submitted will be listed here after verification by the Examination Office.
                    </div>
                  )}
                </div>
              )}

              {/* =========================================================
                  TAB 9: PRINT HUB (11 Chances & Slips)
              ========================================================= */}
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
                      <h6 className="fw-bold text-dark bg-light p-2 border-start border-primary border-4 mb-3">
                        1. Admission Documents
                      </h6>
                      <div className="list-group list-group-flush border rounded-0 mb-3">
                        <div className="list-group-item bg-light d-flex justify-content-between align-items-center p-3 border-0">
                          <div>
                            <span className="fw-semibold">Admission Test Admit Card</span>
                            <br />
                            <small className="text-muted">For DCBL Entrance Examination (DAT-25)</small>
                          </div>
                          <button
                            className="btn btn-sm btn-outline-primary fw-bold rounded-0"
                            onClick={() => window.open("/candidate/documents/dat-admit-card", "_blank")}
                          >
                            <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                          </button>
                        </div>
                        <div className="list-group-item bg-light d-flex justify-content-between align-items-center p-3 border-top">
                          <div>
                            <span className="fw-semibold">DCBL Admission Summary Slip</span>
                            <br />
                            <small className="text-muted">Required during document verification</small>
                          </div>
                          <button
                            className="btn btn-sm btn-outline-primary fw-bold rounded-0"
                            onClick={() => window.print()}
                          >
                            <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 2. Semester Examinations (11 Chances) */}
                    <div className="col-12">
                      <h6 className="fw-bold text-dark bg-light p-2 border-start border-warning border-4 mb-3">
                        2. Semester Examinations (11 chances)
                      </h6>
                      <div className="list-group list-group-flush border rounded-0">
                        <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3 border-bottom">
                          <div>
                            <span className="fw-semibold">Semester Exam Fee Receipt</span>
                            <br />
                            <small className="text-muted">Receipt of Semester Exam Fee</small>
                          </div>
                          <div className="d-flex gap-2">
                            <select
                              className="form-select form-select-sm rounded-0"
                              value={selectedExamApp}
                              onChange={(e) => setSelectedExamApp(e.target.value)}
                              style={{ width: "160px" }}
                            >
                              {[...Array(11)].map((_, i) => (
                                <option key={i} value={i + 1}>
                                  {i + 1}
                                  {i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} Examination
                                </option>
                              ))}
                            </select>
                            <button
                              className="btn btn-sm btn-primary fw-bold rounded-0"
                              onClick={() => triggerToast(`Downloading Fee Receipt for Exam #${selectedExamApp}`)}
                            >
                              <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                            </button>
                          </div>
                        </div>

                        <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3 border-bottom">
                          <div>
                            <span className="fw-semibold">Admit Cards</span>
                            <br />
                            <small className="text-muted">Semester Exam Hall Ticket</small>
                          </div>
                          <div className="d-flex gap-2">
                            <select
                              className="form-select form-select-sm rounded-0"
                              value={selectedExamAdmit}
                              onChange={(e) => setSelectedExamAdmit(e.target.value)}
                              style={{ width: "160px" }}
                            >
                              {[...Array(11)].map((_, i) => (
                                <option key={i} value={i + 1}>
                                  {i + 1}
                                  {i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} Examination
                                </option>
                              ))}
                            </select>
                            <button
                              className="btn btn-sm btn-primary fw-bold rounded-0"
                              onClick={() => triggerToast(`Downloading Admit Card for Exam #${selectedExamAdmit}`)}
                            >
                              <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                            </button>
                          </div>
                        </div>

                        <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3 border-bottom">
                          <div>
                            <span className="fw-semibold">Mark sheets</span>
                            <br />
                            <small className="text-muted">Statement of marks</small>
                          </div>
                          <div className="d-flex gap-2">
                            <select
                              className="form-select form-select-sm rounded-0"
                              value={selectedExamMark}
                              onChange={(e) => setSelectedExamMark(e.target.value)}
                              style={{ width: "160px" }}
                            >
                              {[...Array(11)].map((_, i) => (
                                <option key={i} value={i + 1}>
                                  {i + 1}
                                  {i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} Examination
                                </option>
                              ))}
                            </select>
                            <button
                              className="btn btn-sm btn-primary fw-bold rounded-0"
                              onClick={() => triggerToast(`Downloading Mark Sheet for Exam #${selectedExamMark}`)}
                            >
                              <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                            </button>
                          </div>
                        </div>

                        <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3">
                          <div>
                            <span className="fw-semibold">Re-checked mark sheets</span>
                            <br />
                            <small className="text-muted">Statement of re-evaluated marks</small>
                          </div>
                          <div className="d-flex gap-2">
                            <select
                              className="form-select form-select-sm rounded-0"
                              value={selectedExamRecheckPMS}
                              onChange={(e) => setSelectedExamRecheckPMS(e.target.value)}
                              style={{ width: "160px" }}
                            >
                              {[...Array(11)].map((_, i) => (
                                <option key={i} value={i + 1}>
                                  {i + 1}
                                  {i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} Examination
                                </option>
                              ))}
                            </select>
                            <button
                              className="btn btn-sm btn-primary fw-bold rounded-0"
                              onClick={() => triggerToast(`Downloading Re-checked Mark Sheet for Exam #${selectedExamRecheckPMS}`)}
                            >
                              <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 3. Final Certificates */}
                    <div className="col-12">
                      <h6 className="fw-bold text-dark bg-light p-2 border-start border-success border-4 mb-3">
                        3. Final Certificate Slips
                      </h6>
                      <div className="list-group list-group-flush border rounded-0">
                        <div className="list-group-item bg-light d-flex justify-content-between align-items-center p-3 border-bottom">
                          <div>
                            <span className="fw-semibold">MSPC Application Form</span>
                            <br />
                            <small className="text-muted">Mark Sheet Cum Provisional Certificate</small>
                          </div>
                          <button
                            className="btn btn-sm btn-outline-success fw-bold rounded-0"
                            onClick={() => triggerToast("MSPC Application Form downloaded.")}
                          >
                            <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                          </button>
                        </div>
                        <div className="list-group-item bg-light d-flex justify-content-between align-items-center p-3">
                          <div>
                            <span className="fw-semibold">Diploma Application Form</span>
                            <br />
                            <small className="text-muted">Original Diploma Certificate</small>
                          </div>
                          <button
                            className="btn btn-sm btn-outline-success fw-bold rounded-0"
                            onClick={() => triggerToast("Diploma Application Form downloaded.")}
                          >
                            <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 4. Help & Guidance */}
                    <div className="col-12">
                      <h6 className="fw-bold text-dark bg-light p-2 border-start border-secondary border-4 mb-3">
                        4. Help &amp; Guidance
                      </h6>
                      <div className="list-group list-group-flush border rounded-0">
                        <div className="list-group-item bg-secondary d-flex justify-content-between align-items-center p-3">
                          <div>
                            <span className="fw-bold text-white">Candidate User Manual</span>
                            <br />
                            <small className="text-white-50">PDF Guide for Portal Usage</small>
                          </div>
                          <button
                            type="button"
                            onClick={() => triggerToast("Candidate User Manual will open in a new tab.")}
                            className="btn btn-sm btn-light text-dark fw-semibold rounded-0"
                          >
                            <FontAwesomeIcon icon={faBookOpen} className="me-1" /> View Guide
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

      {/* =========================================================================
          4. FOOTER (Exact User Design & Color Spec)
      ========================================================================= */}
      <footer
        className="text-white py-4 mt-auto"
        style={{ backgroundColor: "var(--dcbl-steel-blue, #224263)", zIndex: 1020 }}
      >
        <div className="container text-center small">
          <p className="text-white fw-bold mb-1">DCBL Online Portal &bull; Distance Education Centre</p>
          <p className="mb-1">
            Barak Upatyaka Banga Sahitya O Sanskriti Sammelan &bull; Banga Bhawan, Silchar - 788001
          </p>
          <p className="text-white-50 mb-0">&copy; {new Date().getFullYear()} All Rights Reserved.</p>
        </div>
      </footer>

    </div>
  );
}