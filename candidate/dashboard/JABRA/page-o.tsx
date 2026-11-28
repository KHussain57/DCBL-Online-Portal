

/**src/app/candidate/dashboard/page.tsx**/

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars, faSignOutAlt, faDownload, faTachometerAlt, faFileAlt, faTimes,
  faCheckCircle, faGraduationCap, faCertificate, faUser, faTimesCircle,
  faClipboardList, faLock, faBook, faCalendarAlt, faSync, faExclamationCircle,
  faBookOpen, faInfoCircle, faClipboardCheck, faKey, faSpinner, faPhone,
  faExclamationTriangle, faArrowLeft, faArrowRight, faHeadset, faEye, faEyeSlash,
  faEnvelope, faClock, faSquareCaretDown, faPrint
} from "@fortawesome/free-solid-svg-icons";
import { formatUniversalDate } from "@/lib/date-utils";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import CandidateRescrutinyPanel from "./CandidateRescrutinyPanel";
import { generateEnrollmentNumber, getSessionLabel } from "@/lib/enrollment-utils";

type CandidateUser = {
  id?: number | string;
  name?: string;
  mobile?: string;
  email?: string;
  classRollNumber?: string;
  classRoll?: string;
  rollNumber?: string;
  regNo?: string;
  registrationNumber?: string;
};

type Registration = {
  id?: number | string;
  registrationNumber?: string;
  registrationNo?: string;
  fullName?: string;
  status: string;
  examCentre?: string;
  submittedAt?: string;
  mobile?: string;
};

interface CertificateApplication {
  id: number;
  applicationNo: string;
  certificateType: "MSPC" | "DIPLOMA";
  regNo: string;
  classRollNumber: string;
  fullName: string;
  yearOfPassing: string;
  grade: string;
  paymentAmount: number;
  paymentUtr: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "ISSUED";
  rejectionReason?: string;
  submittedAt: string;
  updatedAt: string;
}

interface EligibilityData {
  isEligible: boolean;
  eligibilityData: {
    yearOfPassing: string;
    grade: string;
    fullName: string;
  } | null;
  hasApplied: boolean;
  alreadyIssued?: boolean;
  application: CertificateApplication | null;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

async function safeJson(res: Response) { 
  try { 
    const text = await res.text(); 
    if (!text || text.trim().startsWith("<")) return null; 
    return JSON.parse(text); 
  } catch { 
    return null; 
  } 
}

function getCandidatePortalValue(userLike: unknown, keys: string[]): string {
  const sources: any[] = [];
  if (userLike && typeof userLike === "object") sources.push(userLike as any);

  if (typeof window !== "undefined") {
    sources.push({
      classRollNumber: window.localStorage.getItem("dcbl_candidate_roll") || window.localStorage.getItem("dcbl_candidate_classRoll") || window.localStorage.getItem("dcbl_class_roll") || window.localStorage.getItem("dcbl_roll"),
      regNo: window.localStorage.getItem("dcbl_candidate_reg_no") || window.localStorage.getItem("dcbl_reg_no") || window.localStorage.getItem("dcbl_registration_number"),
    });
    for (const storageKey of ["dcbl_candidate", "dcbl_candidate_user", "dcbl_candidate_session"]) {
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw) continue;
        const parsed: any = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          sources.push(parsed);
          if (parsed.user) sources.push(parsed.user);
          if (parsed.candidate) sources.push(parsed.candidate);
          if (parsed.student) sources.push(parsed.student);
        }
      } catch {}
    }
  }
  for (const src of sources) {
    for (const key of keys) {
      const value = src?.[key];
      if (value !== undefined && value !== null && String(value).trim() !== "") {
        return String(value).trim();
      }
    }
  }
  return "";
}

export default function CandidateDashboard() {
  const router = useRouter();
  const mainRef = useRef<HTMLElement | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [accountStatus, setAccountStatus] = useState<"PENDING" | "ADMITTED">("PENDING");
  
  const [currentTime, setCurrentTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [logoutTimer, setLogoutTimer] = useState(3600);
  const [showSessionModal, setShowSessionModal] = useState(false);
  
  const [user, setUser] = useState<CandidateUser>({ name: "Candidate", mobile: "" });
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [examName, setExamName] = useState("DCBL Admission Test");
  const [admissionYear, setAdmissionYear] = useState("2027");
  const [student, setStudent] = useState<any | null>(null);
  const [settings, setSettings] = useState<any | null>(null);
  const [semExamApp, setSemExamApp] = useState<any | null>(null);
  
  // ── Password Change States ──
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showPasswordUI, setShowPasswordUI] = useState(false);
  const [showConfirmPasswordUI, setShowConfirmPasswordUI] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // ── Captcha States ──
  const [captchaText, setCaptchaText] = useState<string>('');
  const [userCaptcha, setUserCaptcha] = useState<string>('');
  const [captchaError, setCaptchaError] = useState<string>('');

  const generateCaptcha = useCallback(() => {
    const chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaText(result);
    setUserCaptcha("");
    setCaptchaError("");
  }, []);

  useEffect(() => {
    generateCaptcha();
  }, [generateCaptcha]);

  const refreshCaptcha = () => {
    generateCaptcha();
  };

  // ── DAT & Semester States ──
  const [datResult, setDatResult] = useState<any>(null);
  const [checkingDat, setCheckingDat] = useState(true);
  const [semResults, setSemResults] = useState<any[]>([]);
  const [semResultsLoading, setSemResultsLoading] = useState(true);
  const [semResultsError, setSemResultsError] = useState("");

  const [rollNumberInput, setRollNumberInput] = useState("");
  const [rollLookupLoading, setRollLookupLoading] = useState(false);
  const [rollLookupError, setRollLookupError] = useState("");
  const [ownershipDenied, setOwnershipDenied] = useState(false);
  const [isArrearsBatchOnly, setIsArrearsBatchOnly] = useState(false);
  const [examStep, setExamStep] = useState(1);
  const [examType, setExamType] = useState<"REGULAR" | "ARREARS" | "BOTH">("REGULAR");
  const [arrearsPapers, setArrearsPapers] = useState<string[]>([]);
  const [examCentreRegular, setExamCentreRegular] = useState("SILCHAR");
  const [examCentreArrearsSem1, setExamCentreArrearsSem1] = useState("SILCHAR");
  const [examCentreArrearsSem2, setExamCentreArrearsSem2] = useState("SILCHAR");
  const [paymentUtr, setPaymentUtr] = useState("");
  const [payDay, setPayDay] = useState("");
  const [payMonth, setPayMonth] = useState("");
  const [payYear, setPayYear] = useState("");
  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ── Certificate Module States ──
  const [certificateSubTab, setCertificateSubTab] = useState<"check" | "apply" | "status">("check");
  const [targetCertType, setTargetCertType] = useState<"MSPC" | "DIPLOMA">("MSPC");
  const [classRollInput, setClassRollInput] = useState("");
  const [eligibilityChecking, setEligibilityChecking] = useState(false);
  const [eligibilityResult, setEligibilityResult] = useState<{ student: any; mspc: EligibilityData; diploma: EligibilityData; } | null>(null);
  const [eligibilityError, setEligibilityError] = useState("");

  const [certPaymentUtr, setCertPaymentUtr] = useState("");
  const [certPayDay, setCertPayDay] = useState("");
  const [certPayMonth, setCertPayMonth] = useState("");
  const [certPayYear, setCertPayYear] = useState("");
  const [certDeclChecked, setCertDeclChecked] = useState(false);
  const [certSubmitting, setCertSubmitting] = useState(false);

  // ── Print Hub States ──
  const [selectedExamApp, setSelectedExamApp] = useState("1");
  const [selectedExamAdmit, setSelectedExamAdmit] = useState("1");
  const [selectedExamMark, setSelectedExamMark] = useState("1");
  const [selectedExamRecheckPMS, setSelectedExamRecheckPMS] = useState("1");
  useEffect(() => setIsMounted(true), []);

  const showToast = useCallback((msg: string, type: "success" | "error") => { 
    setToast({ msg, type }); 
    setTimeout(() => setToast(null), 5000); 
  }, []);

  const logout = useCallback(() => { 
    localStorage.removeItem("dcbl_token"); 
    localStorage.removeItem("dcbl_user"); 
    localStorage.removeItem("dcbl_login_time"); 
    router.push("/candidate/login"); 
  }, [router]);

  const extendSession = () => {
    localStorage.setItem("dcbl_login_time", Date.now().toString());
    setLogoutTimer(3600);
    setShowSessionModal(false);
    showToast("Session extended successfully", "success");
  };

  const handleDownloadSemAdmit = (type: string) => {
    const roll = semExamApp?.classRollNumber || student?.classRollNumber;
    if (!roll) return;
    const cleanType = type.replace("Only", "");
    window.open(`/api/candidate/sem-admit-card?roll=${encodeURIComponent(roll)}&type=${encodeURIComponent(cleanType)}&token=${encodeURIComponent(localStorage.getItem("dcbl_token") || "")}`, "_blank", "noopener,noreferrer");
  };

  const fetchDatResult = useCallback(async (regNo: string) => {
    try {
      const res = await fetch(`/api/candidate/dat-result?regNo=${encodeURIComponent(regNo)}`);
      const data = await safeJson(res);
      if (data?.success) setDatResult(data);
      else setDatResult({ published: false });
    } catch {
      setDatResult({ published: false });
    } finally {
      setCheckingDat(false);
    }
  }, []);

  const fetchSemResults = useCallback(async (roll: string) => {
    if (!roll) {
      setSemResultsError("Class Roll Number not found. Please ensure you are admitted.");
      setSemResultsLoading(false); return;
    }
    try {
      const res = await fetch(`/api/candidate/sem-exam-results?roll=${encodeURIComponent(roll)}`, { cache: "no-store" });
      const data = await safeJson(res);
      if (data?.success && data?.found) setSemResults(data.results);
      else setSemResultsError(data?.message || "No semester examination results published yet.");
    } catch {
      setSemResultsError("Failed to connect to the results server.");
    }
    setSemResultsLoading(false);
  }, []);

  const fetchCandidateSemExamData = useCallback(async (token: string) => { 
    try { 
      const res = await fetch("/api/candidate/exam-apply", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }); 
      const data = await safeJson(res); 
      if (data?.success) { 
        if (data.existingApplication) { setSemExamApp(data.existingApplication); setExamStep(3); } 
        if (data.student) setStudent(data.student); 
        if (data.settings) setSettings(data.settings); 
      } 
    } catch {} 
  }, []);

  const fetchRegistrations = useCallback(async (token: string, userMobile: string) => { 
    if (!userMobile) return; 
    try { 
      const res = await fetch(`/api/candidate/register`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }); 
      const data = await safeJson(res); 
      if (data && Array.isArray(data.registrations)) { 
        setRegistrations(data.registrations); 
        if (data.registrations.length > 0 && data.registrations[0].registrationNumber) {
          fetchDatResult(data.registrations[0].registrationNumber);
        } else setCheckingDat(false);
      } else setCheckingDat(false);
    } catch { setCheckingDat(false); } 
  }, [fetchDatResult]);

  const fetchGeneralSettings = useCallback(async (token: string) => { 
    try { 
      const res = await fetch("/api/admin/settings", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }); 
      const data = await safeJson(res); 
      if (data?.settings) { 
        if (data.settings.exam_name) setExamName(data.settings.exam_name); 
        if (data.settings.admission_year) setAdmissionYear(data.settings.admission_year); 
      } 
    } catch {} 
  }, []);

  const fetchSemSettings = useCallback(async (token: string) => { 
    try { 
      const res = await fetch("/api/admin/sem-exam-settings", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }); 
      const data = await safeJson(res); 
      if (data?.settings) setSettings(data.settings); 
    } catch {} 
  }, []);

  useEffect(() => { 
    const token = localStorage.getItem("dcbl_token"); 
    const rawUser = localStorage.getItem("dcbl_user"); 
    if (!token || !rawUser) { router.push("/candidate/login"); return; } 
    try { 
      const parsed = JSON.parse(rawUser) as CandidateUser; 
      setUser(parsed); 
      if (!localStorage.getItem("dcbl_login_time")) localStorage.setItem("dcbl_login_time", Date.now().toString());
      Promise.all([
        fetchRegistrations(token, parsed.mobile || ""), 
        fetchCandidateSemExamData(token), 
        fetchGeneralSettings(token), 
        fetchSemSettings(token)
      ]).finally(() => setLoading(false)); 
    } catch { router.push("/candidate/login"); } 
  }, [router, fetchRegistrations, fetchCandidateSemExamData, fetchGeneralSettings, fetchSemSettings]);
  
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setCurrentTime(`${formatUniversalDate(now)} | ${now.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true })}`);
      const loginTime = localStorage.getItem("dcbl_login_time");
      if (loginTime && !loading) {
        const remaining = Math.max(0, 3600 - Math.floor((Date.now() - parseInt(loginTime, 10)) / 1000));
        setLogoutTimer(remaining);
        if (remaining <= 300 && remaining > 0) setShowSessionModal(true);
        if (remaining <= 0) logout();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [loading, logout]);

  useEffect(() => {
    if (student?.classRollNumber) {
      fetchSemResults(student.classRollNumber);
    } else {
      const storedRoll = localStorage.getItem("dcbl_candidate_roll") || localStorage.getItem("dcbl_candidate_regno");
      if (storedRoll) fetchSemResults(storedRoll);
      else {
        setSemResultsError("Class Roll Number not found. You must be an admitted student to view semester results.");
        setSemResultsLoading(false);
      }
    }
  }, [student?.classRollNumber, fetchSemResults]);

  useEffect(() => { 
    if (student?.classRollNumber && settings) { 
      const myRoll = parseInt(String(student.classRollNumber).replace(/\D/g, ""), 10); 
      const regFrom = parseInt(settings.rollRegularFrom, 10) || 0; 
      const regTo = parseInt(settings.rollRegularTo, 10) || 0; 
      const arrFrom = parseInt(settings.rollArrearsFrom, 10) || 0; 
      const arrTo = parseInt(settings.rollArrearsTo, 10) || 0; 
      let arrearsOnly = false; 
      if (arrFrom > 0 && arrTo > 0 && myRoll >= arrFrom && myRoll <= arrTo) arrearsOnly = true; 
      else if (regFrom > 0 && regTo > 0 && (myRoll < regFrom || myRoll > regTo)) arrearsOnly = true; 
      setIsArrearsBatchOnly(arrearsOnly); 
      if (arrearsOnly) setExamType("ARREARS"); 
    } 
  }, [student, settings]);

  const regularSemesterConfig: "FIRST" | "SECOND" = settings?.regularSemesterConfig || ((settings?.semExamName?.toLowerCase().includes("second") || settings?.semexamNameR?.toLowerCase().includes("second")) ? "SECOND" : "FIRST");

  useEffect(() => {
    if (regularSemesterConfig === "FIRST" && examType === "BOTH") setExamType("REGULAR");
  }, [regularSemesterConfig, examType]);

  const displayMonthNameR = MONTH_NAMES[parseInt(settings?.semexamMonthR || "08", 10) - 1] || "August";
  const displayYearR = settings?.semexamYearR || "2027";
  const buildSmartTitle = (rawTitle: string, monthName: string, year: string) => { const title = (rawTitle || "").trim(); if (title.toLowerCase().includes(monthName.toLowerCase()) && title.includes(year)) return title; return `${title}, ${monthName}-${year}`; };
  const cleanMainExamTitle = buildSmartTitle(settings?.semExamName || "Semester Examinations", displayMonthNameR, displayYearR);

  // Password Requirements Validation Object
  const passValidation = {
    minLength: newPassword.length >= 8,
    hasLowercase: /[a-z]/.test(newPassword),
    hasUppercase: /[A-Z]/.test(newPassword),
    hasNumber: /\d/.test(newPassword),
    isValid: newPassword.length >= 8 && /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword) && /\d/.test(newPassword)
  };

  // --- Strict Password Change Check ---
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (userCaptcha.trim() !== captchaText) {
      setCaptchaError('Incorrect Security Verification code. Please try again.');
      return;
    }

    if (newPassword !== confirmPassword) { 
      showToast("New passwords do not match.", "error"); 
      return; 
    }

    if (!passValidation.isValid) {
      showToast("Password must meet all security criteria.", "error");
      return;
    }

    const mobileToUse = user?.mobile || (typeof window !== "undefined" ? JSON.parse(localStorage.getItem("dcbl_user") || "{}")?.mobile : "");

    if (!mobileToUse) {
      showToast("User mobile number is missing. Please log in again.", "error");
      return;
    }

    setPasswordLoading(true);
    try {
      const token = localStorage.getItem("dcbl_token");
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ 
          mobile: mobileToUse, 
          password: currentPassword, 
          newPassword: newPassword, 
          step: "change_password", 
          action: "change_password" 
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        showToast("Password updated successfully!", "success");
        setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
        setUserCaptcha(""); refreshCaptcha();
      } else { 
        showToast(data.error || "Password update failed.", "error"); 
        refreshCaptcha();
      }
    } catch { 
      showToast("Network error.", "error"); 
      refreshCaptcha();
    } finally { 
      setPasswordLoading(false); 
    }
  };

  const handleFetchStudentByRoll = async () => { 
    if (!rollNumberInput.trim()) { setRollLookupError("Please enter your Class Roll Number."); return; } 
    setRollLookupLoading(true); setRollLookupError(""); setOwnershipDenied(false); 
    try { 
      const res = await fetch(`/api/candidate/exam-apply?identifier=${encodeURIComponent(rollNumberInput.trim())}`, { headers: { Authorization: `Bearer ${localStorage.getItem("dcbl_token") || ""}` }, cache: "no-store" }); 
      const data = await safeJson(res); 
      if (res.status === 403) { setOwnershipDenied(true); setRollLookupError(data?.error || "ACCESS DENIED"); setStudent(null); setSemExamApp(null); return; } 
      if (data?.success && data.found) { 
        const sMobile = String(data.student?.mobile || "").replace(/\D/g, ""); 
        const uMobile = String(user.mobile || "").replace(/\D/g, ""); 
        if (uMobile && sMobile && uMobile !== sMobile) { setOwnershipDenied(true); setRollLookupError("ACCESS DENIED: You are authorized to open only your own Semester Examination Form."); setStudent(null); setSemExamApp(null); return; } 
        setStudent(data.student); setSettings(data.settings || settings); 
        if (data.existingApplication) { setSemExamApp(data.existingApplication); setExamStep(3); } else { setSemExamApp(null); setExamStep(1); } 
        showToast(`Verification successful. Welcome, ${data.student.fullName}!`, "success"); 
      } else { setRollLookupError(data?.error || "Admitted student record not found."); setStudent(null); setSemExamApp(null); } 
    } catch { setRollLookupError("Network error. Please try again."); } 
    finally { setRollLookupLoading(false); } 
  };

  const handleResetRollLookup = () => { setStudent(null); setSemExamApp(null); setRollNumberInput(""); setRollLookupError(""); setOwnershipDenied(false); setExamStep(1); };
  
  const handleToggleArrearsPaper = (paper: string) => {
    if (examType === "BOTH" && (paper === "Paper-III" || paper === "Paper-IV")) return;
    setArrearsPapers((prev) => prev.includes(paper) ? prev.filter((p) => p !== paper) : [...prev, paper]);
  };

  const feeRegular = (!isArrearsBatchOnly && (examType === "REGULAR" || examType === "BOTH")) ? Number(settings?.semexamfeeRegular || 500) : 0;
  const p12Count = arrearsPapers.filter(p => p === "Paper-I" || p === "Paper-II").length;
  const p34Count = arrearsPapers.filter(p => p === "Paper-III" || p === "Paper-IV").length;
  const feeArrears = (isArrearsBatchOnly || examType === "ARREARS" || examType === "BOTH") ? ((p12Count * Number(settings?.semexamfeeARREARS1 || 200)) + (p34Count * Number(settings?.semexamfeeARREARS2 || 200))) : 0;
  const totalCalculatedFee = feeRegular + feeArrears;

  const isReadyForReview = Boolean(
    ((examType === "REGULAR") || (examType === "ARREARS" && arrearsPapers.length > 0) || (examType === "BOTH" && arrearsPapers.filter(p => p === "Paper-I" || p === "Paper-II").length > 0)) && 
    paymentUtr && paymentUtr.trim().length >= 6 && payDay && payMonth && payYear && declarationChecked
  );

  const handleProceedToReview = (e: React.FormEvent) => { e.preventDefault(); if (!isReadyForReview) { showToast("Please make selections, provide valid payment reference and check declaration.", "error"); return; } setExamStep(2); window.scrollTo(0, 0); };
  
  const handleSubmitExamForm = async () => { 
    const combinedDateString = `${payDay.padStart(2, "0")}/${payMonth.padStart(2, "0")}/${payYear}`; 
    setSubmitting(true); 
    try { 
      const res = await fetch("/api/candidate/exam-apply", { 
        method: "POST", 
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("dcbl_token") || ""}` }, 
        body: JSON.stringify({ classRollNumber: student?.classRollNumber || rollNumberInput, examType: isArrearsBatchOnly ? "ARREARS" : examType, regularSemester: isArrearsBatchOnly ? null : (examType === "BOTH" ? "SECOND" : regularSemesterConfig), arrearsPapers, examCentre: examCentreRegular || examCentreArrearsSem1 || examCentreArrearsSem2 || "SILCHAR", examCentreRegular, examCentreArrearsSem1, examCentreArrearsSem2, paymentUtr, paymentDate: combinedDateString, declarationAccepted: declarationChecked }) 
      }); 
      const data = await safeJson(res); 
      if (res.ok && data?.success) { showToast("Examination Form submitted successfully!", "success"); setSemExamApp(data.application); setExamStep(3); window.scrollTo(0, 0); } 
      else { showToast(data?.error || "Submission failed.", "error"); } 
    } catch { showToast("Network connection error.", "error"); } 
    finally { setSubmitting(false); } 
  };

  const handleCheckEligibility = useCallback(async (overrideRoll?: string) => {
    const rollToUse = (overrideRoll || classRollInput || student?.classRollNumber || "").trim();
    if (!rollToUse) { setEligibilityError("Please enter your Class Roll Number."); return; }
    
    setEligibilityChecking(true); setEligibilityError(""); setEligibilityResult(null);
    try {
      const res = await fetch(`/api/candidate/certificate-eligibility?classRollNumber=${encodeURIComponent(rollToUse)}`, { headers: { Authorization: `Bearer ${localStorage.getItem("dcbl_token")}` } });
      const data = await safeJson(res);
      if (res.ok && data?.success) {
        setEligibilityResult(data);
        if (!data.mspc?.isEligible && !data.diploma?.isEligible) setEligibilityError("No certificate eligibility found for this Roll Number. Please contact the DCBL Office.");
        else showToast("Eligibility verified successfully!", "success");
      } else setEligibilityError(data?.error || "Eligibility check failed.");
    } catch { setEligibilityError("Network error."); }
    finally { setEligibilityChecking(false); }
  }, [classRollInput, student, showToast]);

  useEffect(() => {
    if (activeTab === "certificate") {
      if (student?.classRollNumber && !classRollInput) {
        setClassRollInput(student.classRollNumber);
        handleCheckEligibility(student.classRollNumber);
      }
    }
  }, [activeTab, student, classRollInput, handleCheckEligibility]);

  const isCertFormValid = Boolean(certPaymentUtr.trim().length >= 6 && certPayDay && certPayMonth && certPayYear && certDeclChecked);

  const handleSubmitCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eligibilityResult?.student || !isCertFormValid || certSubmitting) return;
    const eligData = targetCertType === "MSPC" ? eligibilityResult.mspc : eligibilityResult.diploma;
    
    setCertSubmitting(true);
    try {
      const paymentDate = `${certPayDay.padStart(2, "0")}/${certPayMonth.padStart(2, "0")}/${certPayYear}`;
      const res = await fetch("/api/admin/certificate-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("dcbl_token")}` },
        body: JSON.stringify({
          certificateType: targetCertType, regNo: eligibilityResult.student.regNo || registrations[0]?.registrationNumber || "", classRollNumber: eligibilityResult.student.classRollNumber, fullName: user.name, dateOfBirth: eligibilityResult.student.dateOfBirth || "", motherName: eligibilityResult.student.motherName || "", fatherName: eligibilityResult.student.fatherName || "", mobile: user.mobile, email: user.email, yearOfPassing: eligData.eligibilityData?.yearOfPassing, grade: eligData.eligibilityData?.grade, paymentAmount: targetCertType === "MSPC" ? 150 : 250, paymentUtr: certPaymentUtr, paymentDate
        })
      });
      const data = await safeJson(res);
      if (res.ok && data?.success) {
        showToast(`${targetCertType === "MSPC" ? "MSPC" : "Diploma Certificate"} application submitted!`, "success");
        setCertificateSubTab("status");
        handleCheckEligibility(eligibilityResult.student.classRollNumber); 
        setCertPaymentUtr(""); setCertPayDay(""); setCertPayMonth(""); setCertPayYear(""); setCertDeclChecked(false);
      } else showToast(data?.error || "Submission failed.", "error");
    } catch { showToast("Network error.", "error"); } 
    finally { setCertSubmitting(false); }
  };

  const handleDownloadPhase1Admit = (reg?: Registration) => { 
    const regNo = reg?.registrationNumber || ""; 
    window.open(`/api/candidate/admit-card?registrationNumber=${encodeURIComponent(regNo)}&mobile=${encodeURIComponent(user.mobile || "")}&token=${encodeURIComponent(localStorage.getItem("dcbl_token") || "")}`, "_blank", "noopener,noreferrer"); 
  };

  const openRegistrationForm = () => { 
    if (registrations.length > 0) { showToast("Registration Form is already submitted.", "error"); return; } 
    router.push("/candidate/register"); 
  };

  const openExaminationForm = () => { setActiveTab("sem_exam"); setMobileMenuOpen(false); mainRef.current?.scrollTo({ top: 0, behavior: "smooth" }); };
  const regNoOf = (reg: Registration) => reg.registrationNumber || "N/A";
  const hasRegistration = registrations.length > 0;
  const hasSemExam = !!semExamApp;

  const effectiveRoll =
    getCandidatePortalValue(user, ["classRollNumber", "classRoll", "rollNumber"]) ||
    student?.classRollNumber ||
    (typeof window !== "undefined" ? localStorage.getItem("dcbl_candidate_roll") || localStorage.getItem("dcbl_candidate_regno") || "" : "");

  const effectiveRegNo =
    getCandidatePortalValue(user, ["regNo", "registrationNumber"]) ||
    student?.regNo ||
    registrations[0]?.registrationNumber || "";

  const ReviewRow = ({ label, value }: { label: string; value: string }) => (
    <div className="d-flex justify-content-between py-2 border-bottom">
      <div>
        <p className="text-secondary text-uppercase mb-0 small" style={{ fontSize: "10px" }}>{label}</p>
        <p className="text-dark fw-bold mb-0" style={{ fontSize: "13px" }}>{value || "—"}</p>
      </div>
    </div>
  );

  const menuItems = [
    { id: "dashboard", label: "Dashboard", title: "Dashboard", icon: faTachometerAlt },
    { id: "my_profile", label: "Profile", title: "Profile", icon: faUser },
    { id: "applications", label: "Admission", title: "Admission", icon: faClipboardList },
    { id: "academics", label: "Academics", title: "Academics", icon: faBook },
    { id: "sem_exam", label: "Examinations", title: "Examinations", icon: faFileAlt },
    { id: "sem_exam_results", label: "Results", title: "Sem Exam Results", icon: faGraduationCap },
    { id: "rescrutiny", label: "Recheck", title: "Recheck", icon: faClipboardCheck },
    { id: "certificate", label: "Certificates", title: "Certificates", icon: faCertificate },
    { id: "printhub", label: "Print Hub", title: "Print Hub", icon: faPrint },
  ];

  const pageTitle = activeTab === "admission_form" ? "Admission Application" : menuItems.find((m) => m.id === activeTab)?.title || "Dashboard";

  const renderLockedMessage = () => (
    <div className="alert alert-danger bg-danger-subtle border-danger border-opacity-25 rounded-3 p-4 mb-4 text-center">
      <FontAwesomeIcon icon={faLock} className="fs-1 text-danger mb-3 d-block mx-auto" />
      <h5 className="fw-bold text-danger">Feature Locked</h5>
      <p className="text-dark mb-0 mx-auto" style={{ maxWidth: 600 }}>
        This feature is locked until your admission file is verified and uploaded by the DCBL Admission Committee.
      </p>
    </div>
  );

  const renderSemResults = (anchorId?: string) => (
    <div className="card border-0 shadow-sm rounded-0 mb-4" id={anchorId}>
      <div className="card-body p-4">
        <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
          <div className="text-success"><FontAwesomeIcon icon={faGraduationCap} style={{ fontSize: "24px" }} /></div>
          <h5 className="fw-bold text-dark mb-0">&nbsp;Semester Examination Results</h5>
        </div>
        <p className="small fw-semibold text-dark mb-3">View and download your statement of marks</p>

        {semResultsLoading ? (
          <div className="text-center py-4">
            <FontAwesomeIcon icon={faSpinner} spin className="text-success fs-4 mb-2" />
            <p className="small text-muted mb-0">Loading results...</p>
          </div>
        ) : semResults.length === 0 ? (
          <div className="alert alert-light border small text-center text-muted rounded-0 mb-0">
            <FontAwesomeIcon icon={faExclamationTriangle} className="me-2 text-warning" />
            {semResultsError || "No results published yet."}
          </div>
        ) : (
          <div className="table-responsive border border-secondary border-opacity-10">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light text-secondary text-uppercase" style={{ fontSize: "11px" }}>
                <tr>
                  <th className="px-3 py-2">Name of the Exam</th>
                  <th className="px-3 py-2">Date of Exam Held</th>
                  <th className="px-3 py-2 text-center">Category</th>
                  <th className="px-3 py-2 text-center">Class Roll No.</th>
                  <th className="px-3 py-2 text-center">Exam Roll No.</th>
                  <th className="px-3 py-2 text-center">Result</th>
                  <th className="px-3 py-2 text-center">Mark sheet</th>
                </tr>
              </thead>
              <tbody>
                {semResults.map((r, index) => (
                  <tr key={index}>
                    <td className="px-3 fw-bold text-dark">
                      {r.examName}
                      <br />
                      <span className="text-muted fw-normal" style={{ fontSize: "10px" }}>Year: {r.yearOfExam}</span>
                    </td>
                    <td className="px-3">{r.examDate || "—"}</td>
                    <td className="px-3 text-center">
                      <span className={`badge ${r.examCategoryType === "REGULAR" ? "bg-primary" : "bg-warning text-dark"} rounded-0`}>
                        {r.examCategoryType}
                      </span>
                    </td>
                    <td className="px-3 text-center font-monospace fw-bold">{r.classRollNumber}</td>
                    <td className="px-3 text-center font-monospace fw-bold">{r.examRollNumber}</td>
                    <td className="px-3 text-center">
                      <span className={`badge ${r.semResult === "PASS" ? "bg-success" : "bg-danger"} rounded-0`}>
                        {r.semResult}
                      </span>
                    </td>
                    <td className="px-3 text-center">
                      <Link
                        href={`/candidate/sem-exam-marksheet/${r.category}?roll=${encodeURIComponent(r.classRollNumber)}`}
                        target="_blank"
                        className={`btn btn-sm fw-bold px-3 py-2 rounded-0 ${r.examCategoryType === "REGULAR" ? "btn-primary" : "btn-warning text-dark"}`}
                        style={r.examCategoryType === "ARREARS" ? { backgroundColor: "#7e22ce", color: "white", borderColor: "#7e22ce" } : {}}
                      >
                        <FontAwesomeIcon icon={faDownload} className="me-1" /> Mark sheet
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="d-flex vh-100 overflow-hidden bg-light">
        <div className="d-flex flex-column flex-grow-1 p-4"><DashboardSkeleton /></div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      
      {showSessionModal && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center px-3" style={{ backgroundColor: "rgba(0,0,0,0.8)", zIndex: 10000 }}>
          <div className="card bg-white border-0 rounded-4 p-4 shadow-lg text-center" style={{ maxWidth: "420px" }}>
            <FontAwesomeIcon icon={faExclamationTriangle} className="text-warning fs-1 mb-3" />
            <h5 className="fw-bold text-dark">Session Expiring Soon</h5>
            <p className="text-muted small">Your session will expire in <strong className="text-danger font-monospace fs-6">{Math.floor(logoutTimer / 60)}:{(logoutTimer % 60).toString().padStart(2, "0")}</strong> due to inactivity. Do you want to stay signed in?</p>
            <div className="d-flex gap-2 mt-2">
              <button type="button" onClick={logout} className="btn btn-outline-secondary fw-bold flex-grow-1">Logout</button>
              <button type="button" onClick={extendSession} className="btn btn-primary fw-bold flex-grow-1">Stay Signed In</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`position-fixed top-0 end-0 m-3 px-4 py-2 rounded-3 shadow text-white fw-bold small ${toast.type === "error" ? "bg-danger" : "bg-success"}`} style={{ zIndex: 9999 }} role="status" aria-live="polite">
          {toast.msg}
        </div>
      )}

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

      <div className="d-flex flex-grow-1 overflow-hidden position-relative">

        {mobileMenuOpen && (
          <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-md-none" onClick={() => setMobileMenuOpen(false)} style={{ zIndex: 1040 }} />
        )}
        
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
              
              {activeTab === "dashboard" && (
                <>
                  <div className="card border-0 shadow-sm rounded-0 mb-4">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
                        <div className="text-primary"><FontAwesomeIcon icon={faClipboardList} style={{ fontSize: "24px" }} /></div>
                        <h5 className="fw-bold text-dark mb-0">&nbsp;DCBL Admission</h5>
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
                        <h5 className="fw-bold text-dark mb-0">&nbsp;DCBL Academics</h5>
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
                        <h5 className="fw-bold text-dark mb-0">&nbsp;DCBL Examinations</h5>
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
                        <h5 className="fw-bold text-dark mb-0">&nbsp;DCBL Certificates</h5>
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

              {activeTab === "my_profile" && (
                <div className="d-flex flex-column gap-4">
                  
                  {/* ACCOUNT STATUS BANNER */}
                  {accountStatus === "PENDING" ? (
                    <div className="alert alert-warning bg-warning-subtle border-warning border-opacity-50 rounded-3 p-3 shadow-sm">
                      <div className="d-flex align-items-start gap-3">
                        <div className="bg-warning text-dark rounded-circle p-2 d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                          <FontAwesomeIcon icon={faClock} className="fs-5" />
                        </div>
                        <div>
                          <h6 className="fw-bold text-dark mb-1">Admission Verification Pending</h6>
                          <p className="mb-0 text-dark small">
                            Your portal account is created! Your official <strong>Class Roll Number (CRN)</strong>, Registration Number, and Academic Session will be automatically linked here once the Admission Committee completes physical verification and uploads the session admission file.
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
                            Your profile is linked to Class Roll Number <strong>{effectiveRoll || "N/A"}</strong> for Academic Session <strong>{getSessionLabel()}</strong>. You can now access your examination records and document downloads.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                    <div className="row g-3 bg-light rounded-3 mb-1">
                      <h5 className="col-6 fw-bold text-dark text-start border-bottom pb-2 mb-3">
                        <FontAwesomeIcon icon={faUser} className="text-primary me-2" /> Personal Profile
                      </h5>
                      <h6 className="col-6 fw-semibold text-dark text-end border-bottom pb-2 mb-3">
                        <FontAwesomeIcon icon={faKey} className="text-warning me-2" />
                        <u>Change Password</u>
                        <FontAwesomeIcon icon={faSquareCaretDown} className="text-dark ms-2 pulse-bounce" />
                      </h6>
                    </div>
                    
                    {/* Profile Badges Grid */}
                    <div className="row g-3 p-3 bg-light rounded-3 mb-4 border">
                      <div className="col-6 col-md-3">
                        <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: "0.75rem" }}>
                          Class Roll No. (CRN)
                        </small>
                        <div className="fw-bold fs-5 mt-1">
                          {accountStatus === "ADMITTED" ? (
                            <code className="text-primary fs-5">{effectiveRoll || "10001"}</code>
                          ) : (
                            <span className="badge bg-warning text-dark fw-normal">Pending Verification</span>
                          )}
                        </div>
                      </div>

                      <div className="col-6 col-md-3">
                        <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: "0.75rem" }}>
                          Registration No.
                        </small>
                        <div className="fw-bold fs-5 mt-1">
                          {accountStatus === "ADMITTED" ? (
                            <span>{effectiveRegNo || "DAT2026-0001"}</span>
                          ) : (
                            <span className="badge bg-secondary fw-normal">Awaiting CSV Upload</span>
                          )}
                        </div>
                      </div>

                      <div className="col-6 col-md-3">
                        <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: "0.75rem" }}>
                          Academic Session
                        </small>
                        <div className="fw-bold fs-5 mt-1">
                          {accountStatus === "ADMITTED" ? (
                            <span style={{ color: "#882D17" }}>{getSessionLabel()}</span>
                          ) : (
                            <span className="text-muted fs-6">—</span>
                          )}
                        </div>
                      </div>

                      <div className="col-6 col-md-3">
                        <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: "0.75rem" }}>
                          Account Status
                        </small>
                        <div className="mt-1">
                          {accountStatus === "ADMITTED" ? (
                            <span className="badge bg-success">ADMITTED</span>
                          ) : (
                            <span className="badge bg-warning text-dark">PENDING ADMISSION</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label text-muted small fw-bold">Registered Full Name</label>
                        <input className="form-control bg-light fw-bold text-dark rounded-0" value={user?.name || "Candidate"} disabled />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label text-muted small fw-bold">Mobile Number</label>
                        <input className="form-control bg-light fw-bold text-dark font-monospace rounded-0" value={user?.mobile || "-"} disabled />
                      </div>
                      <div className="col-12">
                        <label className="form-label text-muted small fw-bold">Email ID</label>
                        <input className="form-control bg-light fw-bold text-dark rounded-0" value={user?.email || "-"} disabled />
                      </div>
                    </div>
                  </div>

                  <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                    <h5 className="fw-bold text-dark border-bottom pb-2 mb-3">
                      <FontAwesomeIcon icon={faKey} className="text-warning me-2" /> Change Password
                    </h5>
                    <form onSubmit={handleChangePassword} className="d-flex flex-column gap-3">
                      {/* Current Password Field */}
                      <div>
                        <label className="form-label fw-bold small text-dark">Current Password *</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-secondary border-opacity-25">
                            <FontAwesomeIcon icon={faLock} className="text-secondary" />
                          </span>
                          <input 
                            type={showCurrentPassword ? "text" : "password"} 
                            placeholder="Enter current password" 
                            className="form-control" 
                            value={currentPassword} 
                            onChange={(e) => setCurrentPassword(e.target.value)} 
                            required 
                          />
                          <button 
                            type="button" 
                            className="btn btn-outline-secondary" 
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
                            <span className="input-group-text bg-light border-secondary border-opacity-25">
                              <FontAwesomeIcon icon={faLock} className="text-secondary" />
                            </span>
                            <input 
                              type={showPasswordUI ? "text" : "password"} 
                              placeholder="Choose a secure password" 
                              className="form-control" 
                              value={newPassword} 
                              onChange={(e) => setNewPassword(e.target.value)} 
                              required 
                            />
                            <button 
                              type="button" 
                              className="btn btn-outline-secondary" 
                              onClick={() => setShowPasswordUI(!showPasswordUI)}
                            >
                              <FontAwesomeIcon icon={showPasswordUI ? faEyeSlash : faEye} />
                            </button>
                          </div>
                          
                          {/* Live Visual Password Criteria Checklist */}
                          <div className="mt-2 p-2 border border-secondary border-opacity-25 rounded-2 bg-light">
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
                            <span className="input-group-text bg-light border-secondary border-opacity-25">
                              <FontAwesomeIcon icon={faLock} className="text-secondary" />
                            </span>
                            <input 
                              type={showConfirmPasswordUI ? "text" : "password"} 
                              placeholder="Re-enter the same password" 
                              className={`form-control ${confirmPassword.length > 0 && newPassword !== confirmPassword ? "is-invalid" : confirmPassword.length > 0 && passValidation.isValid && newPassword === confirmPassword ? "is-valid" : ""}`} 
                              value={confirmPassword} 
                              onChange={(e) => setConfirmPassword(e.target.value)} 
                              required 
                            />
                            <button 
                              type="button" 
                              className="btn btn-outline-secondary" 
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
                              className="border border-secondary rounded-2 bg-light text-dark d-flex align-items-center justify-content-center px-4 py-2 user-select-none shadow-sm"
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
                              className="btn btn-outline-secondary py-2 px-3" 
                              title="Refresh Captcha"
                            >
                              <FontAwesomeIcon icon={faSync} />
                            </button>

                            <input 
                              type="text" 
                              className={`form-control flex-grow-1 py-2 ${captchaError ? 'is-invalid' : ''}`} 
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

                      {/* Submit Action Button (Matching Signup UI/UX) */}
                      <div className="mt-4 text-center d-flex flex-column align-items-center gap-3">
                        <button 
                          type="submit" 
                          className={`btn btn-lg fw-bold px-5 py-2 ${(passValidation.isValid && userCaptcha.trim().length > 0 && currentPassword.trim().length > 0) ? "btn-primary shadow-sm" : "btn-secondary opacity-75"}`} 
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

              {activeTab === "sem_exam_results" && (
                accountStatus === "PENDING" ? renderLockedMessage() : renderSemResults()
              )}

              {activeTab === "rescrutiny" && (
                accountStatus === "PENDING" ? renderLockedMessage() : <CandidateRescrutinyPanel />
              )}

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
                      <div className="list-group-item bg-secondary-subtle d-flex justify-content-between align-items-center p-3
                        border border-secondary-subtle border-top-1 border-end-0 border-bottom-0 border-start-0">
                          <div><span className="fw-semibold laser-1">Admission Test Admit Card</span><br/><small className="text-muted">For DCBL Entrance Examination</small></div>
                          <button className="btn btn-sm btn-outline-primary fw-bold rounded-0" onClick={() => window.open('/candidate/documents/dat-admit-card', '_blank')}><FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print</button>
                        </div>
                      
                      <div className="list-group list-group-flush border rounded-0">
                        <div className="list-group-item bg-secondary-subtle d-flex justify-content-between align-items-center p-3
                        border border-secondary-subtle border-top-1 border-end-0 border-bottom-1 border-start-0">
                          <div><span className="fw-semibold laser-1">DCBL Admission Slip</span><br/><small className="text-muted">Required during document submission</small></div>
                          <button className="btn btn-sm btn-outline-primary fw-bold rounded-0" onClick={() => window.open('/candidate/documents/admission-slip', '_blank')}><FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print</button>
                        </div>
                        
                        
                        
                      </div>
                    </div>

                    {/* 2. Semester Examinations */}
                    <div className="col-12">
                      <h6 className="fw-bold text-dark bg-light p-2 border-start border-warning border-4 mb-3">2. Semester Examinations (11 chances)</h6>
                      <div className="list-group list-group-flush border rounded-0">
                        <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3
                        border border-danger-subtle border-top-1 border-end-0 border-bottom-1 border-start-0">
                          <div><span className="fw-semibold laser-2">Semester Exam Fee Receipt</span><br/><small className="text-muted">Receipt of Semester Exam Fee</small></div>
                          <div className="d-flex gap-2">
                            <select className="form-select form-select-sm rounded-0" value={selectedExamApp} onChange={(e) => setSelectedExamApp(e.target.value)} style={{ width: "160px" }}>
                              {[...Array(11)].map((_, i) => <option key={i} value={i+1}>{i+1}{i===0?'st':i===1?'nd':i===2?'rd':'th'} Examination</option>)}
                            </select>
                            
                            
                            {/* FIXED: changed selectedExamMark to selectedExamApp here */}
                            <button className="btn btn-sm btn-primary fw-bold rounded-0" onClick={() => window.open(`/candidate/documents/sem-exam-fee-receipt?exam=${selectedExamApp}`, '_blank')}>
                              <FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print
                            </button>
                            
                            
                            
                          </div>
                        </div>
                        <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3">
                          <div><span className="fw-semibold laser-2">Admit Cards</span><br/><small className="text-muted">Semester Exam Hall Ticket</small></div>
                          <div className="d-flex gap-2">
                            <select className="form-select form-select-sm rounded-0" value={selectedExamAdmit} onChange={(e) => setSelectedExamAdmit(e.target.value)} style={{ width: "160px" }}>
                              {[...Array(11)].map((_, i) => <option key={i} value={i+1}>{i+1}{i===0?'st':i===1?'nd':i===2?'rd':'th'} Examination</option>)}
                            </select>
                            <button className="btn btn-sm btn-primary fw-bold rounded-0" onClick={() => window.open(`/candidate/documents/sem-admit-card?exam=${selectedExamAdmit}`, '_blank')}><FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print</button>
                          </div>
                        </div>
                        <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3
                        border border-danger-subtle border-top-1 border-end-0 border-bottom-0 border-start-0">
                          <div><span className="fw-semibold laser-2">Mark sheets</span><br/><small className="text-muted">Statement of marks</small></div>
                          <div className="d-flex gap-2">
                            <select className="form-select form-select-sm rounded-0" value={selectedExamMark} onChange={(e) => setSelectedExamMark(e.target.value)} style={{ width: "160px" }}>
                              {[...Array(11)].map((_, i) => <option key={i} value={i+1}>{i+1}{i===0?'st':i===1?'nd':i===2?'rd':'th'} Examination</option>)}
                            </select>
                            
                            <button className="btn btn-sm btn-primary fw-bold rounded-0" onClick={() => window.open(`/candidate/documents/sem-mark-sheets?exam=${selectedExamMark}`, '_blank')}><FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print</button>
                          </div></div>
                          
                         <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3
                         border border-danger-subtle border-top-1 border-end-0 border-bottom-1 border-start-0">
                          <div><span className="fw-semibold laser-2">Re-checked mark sheets</span><br/><small className="text-muted">Statement of re-evaluated marks</small></div>
                          <div className="d-flex gap-2">
                            <select className="form-select form-select-sm rounded-0" value={selectedExamRecheckPMS} onChange={(e) => setSelectedExamRecheckPMS(e.target.value)} style={{ width: "160px" }}>
                              {[...Array(11)].map((_, i) => <option key={i} value={i+1}>{i+1}{i===0?'st':i===1?'nd':i===2?'rd':'th'} Examination</option>)}
                            </select>
                            <button className="btn btn-sm btn-primary fw-bold rounded-0" onClick={() => window.open(`/candidate/documents/sem-recheck-pms?exam=${selectedExamRecheckPMS}`, '_blank')}><FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print</button>
                          </div>
                        
                        </div>
                      </div>
                    </div>

                    {/* 3. Final Certificates */}
                    <div className="col-12">
                      <h6 className="fw-bold text-dark bg-light p-2 border-start border-success border-4 mb-3">3. Final Certificate Slips</h6>
                      <div className="list-group list-group-flush border rounded-0">
                        <div className="list-group-item bg-primary-subtle d-flex justify-content-between align-items-center p-3
                        border border-primary-subtle border-top-1 border-end-0 border-bottom-0 border-start-0">
                          <div><span className="fw-semibold laser-3">MSPC Application Form</span><br/><small className="text-muted">Mark Sheet Cum Provisional Certificate</small></div>
                          <button className="btn btn-sm btn-outline-success fw-bold rounded-0" onClick={() => window.open('/candidate/documents/mspc-application-form', '_blank')}>
                          <FontAwesomeIcon icon={faDownload} className="me-1"/> View &amp; Print
                          </button>
                        </div>
                        <div className="list-group-item bg-primary-subtle d-flex justify-content-between align-items-center p-3
                         border border-primary-subtle  border-top-1 border-end-0 border-bottom-1 border-start-0">
                          <div><span className="fw-semibold  laser-3">Diploma Application Form</span><br/><small className="text-muted">Original Diploma Certificate</small></div>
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
                        <div className="list-group-item bg-secondary d-flex justify-content-between align-items-center p-3
                        border border-tertiary border-top-1 border-end-0 border-bottom-1 border-start-0">
                          <div><span className="fw-bold text-white laser-4">Candidate User Manual</span><br/><small className="fw-500 text-white">PDF Guide for Portal Usage</small></div>
                          <button type="button" onClick={() => showToast("Manual will be available soon", "success")} className="btn btn-sm btn-light text-dark fw-semibold rounded-0"><FontAwesomeIcon icon={faBookOpen} className="me-1"/> View Guide</button>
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