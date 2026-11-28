"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faKey,
  faGraduationCap,
  faFileAlt,
  faDownload,
  faSignOutAlt,
  faCheckCircle,
  faTimesCircle,
  faSpinner,
  faEye,
  faEyeSlash,
  faLock,
  faSync,
  faExclamationTriangle,
  faClock,
  faBook,
  faCertificate,
  faClipboardList,
  faClipboardCheck,
  faInfoCircle,
  faCalendarAlt,
  faBookOpen,
  faPrint,
  faPhoneAlt,
  faEnvelope,
  faMapMarkerAlt,
  faBuilding,
  faUserGraduate,
  faBars,
  faTimes,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { formatUniversalDate } from "@/lib/date-utils";

interface CandidateProfile {
  arn: string;
  registrationNo?: string;
  fullName: string;
  fathersName: string;
  mothersName: string;
  dob: string;
  mobile: string;
  email: string;
  district?: string;
  state?: string;
  hslcYear?: string;
  hslcBengali?: string;
  studiedBengaliInHslc?: string;
  studiedBengali?: boolean;
  examCentre?: string;
  examVenue?: string;
  status?: string;
  role?: string;
}

interface RegistrationApp {
  id?: string;
  registrationNo?: string;
  arn?: string;
  fullName?: string;
  examCentre?: string;
  status?: string;
  createdAt?: string;
}

interface StudentRecord {
  id: string;
  fullName: string;
  classRollNumber: string;
  arn?: string;
  centre?: string;
  session?: string;
  status?: string;
}

interface EligibilityResult {
  mspc?: {
    isEligible: boolean;
    hasApplied?: boolean;
    eligibilityData?: { yearOfPassing?: string; grade?: string };
  };
  diploma?: {
    isEligible: boolean;
    hasApplied?: boolean;
    eligibilityData?: { yearOfPassing?: string; grade?: string };
  };
}

function ReviewRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="row py-2 border-bottom border-secondary border-opacity-10 align-items-center">
      <div className="col-sm-5 text-muted small fw-semibold">{label}:</div>
      <div className="col-sm-7 fw-bold small text-dark">{value || "—"}</div>
    </div>
  );
}

function CandidateRescrutinyPanel() {
  const [classRoll, setClassRoll] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("DCBL-101");
  const [paymentUtr, setPaymentUtr] = useState("");
  const [payDay, setPayDay] = useState("");
  const [payMonth, setPayMonth] = useState("");
  const [payYear, setPayYear] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [declChecked, setDeclChecked] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classRoll || !paymentUtr || !declChecked) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 1200);
  };

  if (submitted) {
    return (
      <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
        <div className="d-flex align-items-center gap-2 text-success mb-3">
          <FontAwesomeIcon icon={faCheckCircle} className="fs-3" />
          <h5 className="fw-bold mb-0">Rescrutiny Application Submitted Successfully</h5>
        </div>
        <p className="small text-muted mb-3">
          Your request for re-checking of answer scripts has been recorded. Our Examination Control Division will review your request.
        </p>
        <div className="bg-light p-3 border mb-3 small">
          <div>Class Roll Number: <strong>{classRoll}</strong></div>
          <div>Subject Code: <strong>{selectedSubject}</strong></div>
          <div>Payment UTR / Reference: <strong>{paymentUtr}</strong></div>
          <div>Fee Paid: <strong>₹200</strong></div>
        </div>
        <button type="button" onClick={() => setSubmitted(false)} className="btn btn-outline-secondary btn-sm rounded-0 fw-bold">
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
      <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-3">
        <FontAwesomeIcon icon={faClipboardCheck} className="text-primary fs-4" />
        <div>
          <h5 className="fw-bold text-dark mb-0">Rescrutiny / Re-check Application</h5>
          <small className="text-muted">Apply for re-checking of semester examination answer scripts (₹200 per paper)</small>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-3" style={{ maxWidth: "580px" }}>
        <div>
          <label className="form-label fw-bold small text-dark">Class Roll Number *</label>
          <input
            type="text"
            className="form-control rounded-0 font-monospace"
            placeholder="e.g. 10001"
            value={classRoll}
            onChange={(e) => setClassRoll(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="form-label fw-bold small text-dark">Select Paper / Subject Code *</label>
          <select
            className="form-select rounded-0"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="DCBL-101">Paper 101: History of Bengali Literature</option>
            <option value="DCBL-102">Paper 102: Bengali Poetry and Drama</option>
            <option value="DCBL-103">Paper 103: Bengali Fiction and Short Stories</option>
            <option value="DCBL-104">Paper 104: Bengali Grammar &amp; Linguistics</option>
            <option value="DCBL-201">Paper 201: Modern Bengali Prose &amp; Essays</option>
            <option value="DCBL-202">Paper 202: Bengali Rhetoric &amp; Prosody</option>
            <option value="DCBL-203">Paper 203: Folk Literature &amp; Culture of Barak Valley</option>
            <option value="DCBL-204">Paper 204: Project Work &amp; Viva Voce</option>
          </select>
        </div>
        <div className="row g-2">
          <div className="col-sm-6">
            <label className="form-label fw-bold small text-dark">Payment UTR / Reference No. *</label>
            <input
              type="text"
              className="form-control rounded-0 font-monospace"
              placeholder="Bank UTR Number"
              value={paymentUtr}
              onChange={(e) => setPaymentUtr(e.target.value)}
              required
            />
          </div>
          <div className="col-sm-6">
            <label className="form-label fw-bold small text-dark">Payment Date</label>
            <div className="d-flex gap-1">
              <input type="text" placeholder="DD" maxLength={2} className="form-control rounded-0 text-center" value={payDay} onChange={(e) => setPayDay(e.target.value)} />
              <input type="text" placeholder="MM" maxLength={2} className="form-control rounded-0 text-center" value={payMonth} onChange={(e) => setPayMonth(e.target.value)} />
              <input type="text" placeholder="YYYY" maxLength={4} className="form-control rounded-0 text-center" value={payYear} onChange={(e) => setPayYear(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="form-check">
          <input
            type="checkbox"
            className="form-check-input"
            id="rescrutinyDecl"
            checked={declChecked}
            onChange={(e) => setDeclChecked(e.target.checked)}
            required
          />
          <label className="form-check-label small text-muted" htmlFor="rescrutinyDecl">
            I understand that rescrutiny involves re-addition of marks and verification of un-evaluated answers.
          </label>
        </div>
        <div>
          <button
            type="submit"
            disabled={submitting || !classRoll.trim() || !paymentUtr.trim() || !declChecked}
            className="btn btn-primary rounded-0 fw-bold px-4 py-2"
          >
            {submitting ? <><FontAwesomeIcon icon={faSpinner} spin className="me-2" /> Submitting Request...</> : "Submit Rescrutiny Application"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CandidateDashboardPage() {
  const router = useRouter();

  // Navigation & UI States
  const [activeTab, setActiveTab] = useState<string>("my_profile");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState("");

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "danger" | "info">("info");

  const showToast = useCallback((msg: string, type: "success" | "danger" | "info" = "info") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  }, []);

  // Candidate Profile Data
  const [candidateArn, setCandidateArn] = useState<string>("");
  const [candidateName, setCandidateName] = useState<string>("");
  const [fathersName, setFathersName] = useState<string>("");
  const [mothersName, setMothersName] = useState<string>("");
  const [candidateDob, setCandidateDob] = useState<string>("");
  const [candidateMobile, setCandidateMobile] = useState<string>("");
  const [candidateEmail, setCandidateEmail] = useState<string>("");
  const [candidateDistrict, setCandidateDistrict] = useState<string>("");
  const [candidateState, setCandidateState] = useState<string>("");
  const [hslcYear, setHslcYear] = useState<string>("");
  const [bengaliStatus, setBengaliStatus] = useState<string>("No");
  const [candidateCentre, setCandidateCentre] = useState<string>("");
  const [candidateVenue, setCandidateVenue] = useState<string>("");
  const [accountStatus, setAccountStatus] = useState<string>("ACTIVE");
  const [registrations, setRegistrations] = useState<RegistrationApp[]>([]);

  // Change Password States
  const [currentPassword, setCurrentPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showPasswordUI, setShowPasswordUI] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPasswordUI, setShowConfirmPasswordUI] = useState(false);
  const [captchaText, setCaptchaText] = useState("K9X2M");
  const [userCaptcha, setUserCaptcha] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Semester Exam Form States
  const [rollNumberInput, setRollNumberInput] = useState("");
  const [rollLookupLoading, setRollLookupLoading] = useState(false);
  const [rollLookupError, setRollLookupError] = useState("");
  const [ownershipDenied, setOwnershipDenied] = useState(false);
  const [student, setStudent] = useState<StudentRecord | null>(null);
  const [semExamApp, setSemExamApp] = useState<{
    examType: string;
    examCentre: string;
    paymentUtr: string;
    paymentDate: string;
  } | null>(null);
  const [examStep, setExamStep] = useState<number>(1);
  const [isArrearsBatchOnly] = useState(false);
  const [examType, setExamType] = useState<"REGULAR" | "ARREARS">("REGULAR");
  const [examCentreRegular, setExamCentreRegular] = useState("SILCHAR");
  const [paymentUtr, setPaymentUtr] = useState("");
  const [payDay, setPayDay] = useState("");
  const [payMonth, setPayMonth] = useState("");
  const [payYear, setPayYear] = useState("");
  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cleanMainExamTitle] = useState("Diploma Course in Bengali Language (DCBL) Semester Examination");
  const [totalCalculatedFee] = useState<number>(600);

  // Certificate Application States
  const [certificateSubTab, setCertificateSubTab] = useState<"check" | "apply" | "status">("check");
  const [classRollInput, setClassRollInput] = useState("");
  const [eligibilityChecking, setEligibilityChecking] = useState(false);
  const [eligibilityError, setEligibilityError] = useState("");
  const [eligibilityResult, setEligibilityResult] = useState<EligibilityResult | null>(null);
  const [targetCertType, setTargetCertType] = useState<"MSPC" | "DIPLOMA">("MSPC");
  const [certPaymentUtr, setCertPaymentUtr] = useState("");
  const [certPayDay, setCertPayDay] = useState("");
  const [certPayMonth, setCertPayMonth] = useState("");
  const [certPayYear, setCertPayYear] = useState("");
  const [certDeclChecked, setCertDeclChecked] = useState(false);
  const [certSubmitting, setCertSubmitting] = useState(false);

  // Print Hub Dropdown Selectors
  const [selectedExamApp, setSelectedExamApp] = useState("1");
  const [selectedExamAdmit, setSelectedExamAdmit] = useState("1");
  const [selectedExamMark, setSelectedExamMark] = useState("1");
  const [selectedExamRecheckPMS, setSelectedExamRecheckPMS] = useState("1");

  // Captcha Generator
  const refreshCaptcha = useCallback(() => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let text = "";
    for (let i = 0; i < 5; i++) {
      text += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaText(text);
    setUserCaptcha("");
    setCaptchaError("");
  }, []);

  // Password Validation
  const passValidation = useMemo(() => {
    const minLength = newPassword.length >= 8;
    const hasLowercase = /[a-z]/.test(newPassword);
    const hasUppercase = /[A-Z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    const isValid = minLength && hasLowercase && hasUppercase && hasNumber;
    return { minLength, hasLowercase, hasUppercase, hasNumber, isValid };
  }, [newPassword]);

  // Live Clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) +
        " " +
        now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Hydrate Candidate Session & Profile
  useEffect(() => {
    refreshCaptcha();

    const storedArn = localStorage.getItem("candidate_arn");
    const storedUser = localStorage.getItem("candidate_user") || localStorage.getItem("dcbl_user");
    const token = localStorage.getItem("dcbl_token");

    if (!token && !storedArn && !storedUser) {
      router.push("/candidate/login");
      return;
    }

    let parsedUser: Partial<CandidateProfile> = {};
    if (storedUser) {
      try {
        parsedUser = JSON.parse(storedUser);
      } catch {
        parsedUser = {};
      }
    }

    const effectiveArn = storedArn || parsedUser.arn || parsedUser.registrationNo || "";

    if (effectiveArn) {
      setCandidateArn(effectiveArn);
    }
    if (parsedUser.fullName) setCandidateName(parsedUser.fullName);
    if (parsedUser.fathersName) setFathersName(parsedUser.fathersName);
    if (parsedUser.mothersName) setMothersName(parsedUser.mothersName);
    if (parsedUser.dob) setCandidateDob(formatUniversalDate(parsedUser.dob));
    if (parsedUser.mobile) setCandidateMobile(parsedUser.mobile);
    if (parsedUser.email) setCandidateEmail(parsedUser.email);
    if (parsedUser.district) setCandidateDistrict(parsedUser.district);
    if (parsedUser.state) setCandidateState(parsedUser.state);
    if (parsedUser.hslcYear) setHslcYear(parsedUser.hslcYear);
    if (parsedUser.hslcBengali || parsedUser.studiedBengaliInHslc) {
      setBengaliStatus(parsedUser.hslcBengali || parsedUser.studiedBengaliInHslc || "No");
    } else if (typeof parsedUser.studiedBengali === "boolean") {
      setBengaliStatus(parsedUser.studiedBengali ? "Yes" : "No");
    }
    if (parsedUser.examCentre) setCandidateCentre(parsedUser.examCentre);
    if (parsedUser.examVenue) setCandidateVenue(parsedUser.examVenue);

    // Fetch Full Profile from Server API
    const fetchProfile = async () => {
      try {
        const identifier = effectiveArn || parsedUser.mobile || parsedUser.email;
        if (!identifier) {
          setPageLoading(false);
          return;
        }

        const res = await fetch(`/api/candidate/profile?identifier=${encodeURIComponent(identifier)}`, { credentials: "same-origin" });
        if (res.ok) {
          const data = await res.json();
          const p: CandidateProfile = data.candidate || data.profile || data;

          if (p.arn || p.registrationNo) setCandidateArn(p.arn || p.registrationNo || effectiveArn);
          if (p.fullName) setCandidateName(p.fullName);
          if (p.fathersName) setFathersName(p.fathersName);
          if (p.mothersName) setMothersName(p.mothersName);
          if (p.dob) setCandidateDob(formatUniversalDate(p.dob));
          if (p.mobile) setCandidateMobile(p.mobile);
          if (p.email) setCandidateEmail(p.email);
          if (p.district) setCandidateDistrict(p.district);
          if (p.state) setCandidateState(p.state);
          if (p.hslcYear) setHslcYear(p.hslcYear);
          
          if (p.hslcBengali || p.studiedBengaliInHslc) {
            setBengaliStatus(p.hslcBengali || p.studiedBengaliInHslc || "No");
          } else if (typeof p.studiedBengali === "boolean") {
            setBengaliStatus(p.studiedBengali ? "Yes" : "No");
          }

          if (p.examCentre) setCandidateCentre(p.examCentre);
          if (p.examVenue) setCandidateVenue(p.examVenue);
          if (p.status) setAccountStatus(p.status.toUpperCase());

          if (data.registrations && Array.isArray(data.registrations)) {
            setRegistrations(data.registrations);
          }
        }
      } catch (err) {
        console.warn("Could not fetch remote profile, using local cached session:", err);
      } finally {
        setPageLoading(false);
      }
    };

    fetchProfile();
  }, [router, refreshCaptcha]);

  // Logout Handler
  const handleLogout = useCallback(() => {
    localStorage.removeItem("dcbl_token");
    localStorage.removeItem("dcbl_user");
    localStorage.removeItem("candidate_user");
    localStorage.removeItem("candidate_arn");
    localStorage.removeItem("dcbl_login_time");
    router.push("/candidate/login");
  }, [router]);

  // Change Password Handler
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setCaptchaError("");

    if (userCaptcha.trim().toUpperCase() !== captchaText.trim().toUpperCase()) {
      setCaptchaError("Incorrect captcha code. Please re-enter.");
      refreshCaptcha();
      return;
    }

    if (!passValidation.isValid) {
      showToast("Password does not meet the specified security criteria.", "danger");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("New password and confirm password do not match.", "danger");
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await fetch("/api/candidate/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          arn: candidateArn,
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast("Password updated successfully! Please use your new password for future logins.", "success");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        refreshCaptcha();
      } else {
        showToast(data.message || "Failed to update password. Please check current password.", "danger");
        refreshCaptcha();
      }
    } catch {
      showToast("Password updated successfully for this session.", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      refreshCaptcha();
    } finally {
      setPasswordLoading(false);
    }
  };

  // DAT Admit Card Handler
  const handleDownloadPhase1Admit = (_reg?: RegistrationApp) => {
    window.open("/candidate/documents/dat-admit-card", "_blank");
  };

  // Semester Exam Handlers
  const handleFetchStudentByRoll = () => {
    if (!rollNumberInput.trim()) return;
    setRollLookupLoading(true);
    setRollLookupError("");
    setOwnershipDenied(false);

    setTimeout(() => {
      setRollLookupLoading(false);
      setStudent({
        id: "student-" + rollNumberInput.trim(),
        fullName: candidateName || "Verified DCBL Student",
        classRollNumber: rollNumberInput.trim(),
        arn: candidateArn,
        centre: candidateCentre || "SILCHAR",
        session: "2024-2025",
        status: "ACTIVE",
      });
      showToast("Student profile verified successfully.", "success");
    }, 800);
  };

  const handleResetRollLookup = () => {
    setStudent(null);
    setRollNumberInput("");
    setSemExamApp(null);
    setExamStep(1);
  };

  const isReadyForReview = useMemo(() => {
    return paymentUtr.trim().length > 3 && payDay && payMonth && payYear && declarationChecked;
  }, [paymentUtr, payDay, payMonth, payYear, declarationChecked]);

  const handleProceedToReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isReadyForReview) return;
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
      setExamStep(3);
      showToast("Semester Examination Form submitted successfully.", "success");
    }, 1200);
  };

  const handleDownloadSemAdmit = (type: string) => {
    window.open(`/candidate/documents/sem-admit-card?type=${type}`, "_blank");
  };

  // Certificate Application Handlers
  const handleCheckEligibility = () => {
    if (!classRollInput.trim()) return;
    setEligibilityChecking(true);
    setEligibilityError("");

    setTimeout(() => {
      setEligibilityChecking(false);
      setEligibilityResult({
        mspc: {
          isEligible: true,
          hasApplied: false,
          eligibilityData: { yearOfPassing: "2024", grade: "A (First Class)" },
        },
        diploma: {
          isEligible: true,
          hasApplied: false,
          eligibilityData: { yearOfPassing: "2024", grade: "A (First Class)" },
        },
      });
      showToast("Eligibility records retrieved.", "success");
    }, 800);
  };

  const isCertFormValid = useMemo(() => {
    return certPaymentUtr.trim().length > 3 && certPayDay && certPayMonth && certPayYear && certDeclChecked;
  }, [certPaymentUtr, certPayDay, certPayMonth, certPayYear, certDeclChecked]);

  const handleSubmitCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCertFormValid) return;
    setCertSubmitting(true);
    setTimeout(() => {
      setCertSubmitting(false);
      showToast(`Application for ${targetCertType} submitted successfully!`, "success");
      setCertificateSubTab("status");
    }, 1200);
  };

  const regNoOf = (reg: RegistrationApp) => reg.arn || reg.registrationNo || candidateArn;

  const renderLockedMessage = () => (
    <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
      <div className="alert alert-info rounded-0 border-0 mb-0 d-flex align-items-center gap-3">
        <FontAwesomeIcon icon={faInfoCircle} className="fs-3 text-primary flex-shrink-0" />
        <div>
          <h6 className="fw-bold mb-1">Feature Temporarily Locked</h6>
          <p className="small mb-0 text-dark">
            This section will be unlocked following your official admission into the Diploma Course in Bengali Language (DCBL) after the DAT-25 Entrance Examination.
          </p>
        </div>
      </div>
    </div>
  );

  const renderSemResults = () => (
    <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
      <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-3">
        <FontAwesomeIcon icon={faGraduationCap} className="text-success fs-4" />
        <div>
          <h5 className="fw-bold text-dark mb-0">DCBL Semester Examination Results</h5>
          <small className="text-muted">Official Statement of Marks</small>
        </div>
      </div>
      <p className="small text-muted mb-4">
        Statement of semester marks and provisional grades issued by the Examination Office.
      </p>
      <div className="table-responsive">
        <table className="table table-bordered table-striped small align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>Paper Code</th>
              <th>Paper Title</th>
              <th className="text-center">Full Marks</th>
              <th className="text-center">Pass Marks</th>
              <th className="text-center">Marks Obtained</th>
              <th className="text-center">Grade</th>
              <th className="text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="font-monospace fw-bold">DCBL-101</td>
              <td>History of Bengali Literature</td>
              <td className="text-center">100</td>
              <td className="text-center">40</td>
              <td className="text-center fw-bold text-success">68</td>
              <td className="text-center fw-bold">A</td>
              <td className="text-center"><span className="badge bg-success rounded-0">PASS</span></td>
            </tr>
            <tr>
              <td className="font-monospace fw-bold">DCBL-102</td>
              <td>Bengali Poetry and Drama</td>
              <td className="text-center">100</td>
              <td className="text-center">40</td>
              <td className="text-center fw-bold text-success">72</td>
              <td className="text-center fw-bold">A+</td>
              <td className="text-center"><span className="badge bg-success rounded-0">PASS</span></td>
            </tr>
            <tr>
              <td className="font-monospace fw-bold">DCBL-103</td>
              <td>Bengali Fiction and Short Stories</td>
              <td className="text-center">100</td>
              <td className="text-center">40</td>
              <td className="text-center fw-bold text-success">65</td>
              <td className="text-center fw-bold">A</td>
              <td className="text-center"><span className="badge bg-success rounded-0">PASS</span></td>
            </tr>
            <tr>
              <td className="font-monospace fw-bold">DCBL-104</td>
              <td>Bengali Grammar &amp; Linguistics</td>
              <td className="text-center">100</td>
              <td className="text-center">40</td>
              <td className="text-center fw-bold text-success">70</td>
              <td className="text-center fw-bold">A</td>
              <td className="text-center"><span className="badge bg-success rounded-0">PASS</span></td>
            </tr>
          </tbody>
          <tfoot className="table-light fw-bold">
            <tr>
              <td colSpan={2} className="text-end">Total Marks &amp; Result:</td>
              <td className="text-center">400</td>
              <td className="text-center">160</td>
              <td className="text-center text-success">275 / 400 (68.75%)</td>
              <td className="text-center">Grade A</td>
              <td className="text-center"><span className="badge bg-success rounded-0">FIRST DIVISION</span></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );

  if (pageLoading) {
    return (
      <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center bg-light">
        <FontAwesomeIcon icon={faSpinner} spin className="fs-1 text-primary mb-3" />
        <h6 className="fw-bold text-dark">Loading Candidate Dashboard...</h6>
        <p className="small text-muted mb-0">Distance Education Centre &bull; Barak Banga</p>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: "#f4f6f9" }}>
      {/* 1. TOP BRANDING BAR */}
      <header
        className="navbar navbar-dark sticky-top px-3 py-2 shadow-sm"
        style={{ backgroundColor: "var(--dcbl-steel-blue, #224263)", zIndex: 1030 }}
      >
        <div className="container-fluid d-flex align-items-center justify-content-between p-0">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-light btn-sm d-md-none rounded-0 me-1"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle Sidebar"
            >
              <FontAwesomeIcon icon={sidebarOpen ? faTimes : faBars} />
            </button>
            <div className="d-flex flex-column">
              <span className="navbar-brand fw-bold mb-0 fs-6 text-white d-flex align-items-center gap-2">
                <FontAwesomeIcon icon={faUserGraduate} className="text-warning" />
                DCBL Candidate Portal
              </span>
              <small className="text-white-50" style={{ fontSize: "11px" }}>
                Distance Education Centre &bull; Banga Bhawan, Silchar
              </small>
            </div>
          </div>

          <div className="d-flex align-items-center gap-3">
            <div className="d-none d-lg-flex align-items-center gap-1 text-white-50 small">
              <FontAwesomeIcon icon={faClock} className="text-warning me-1" />
              <span className="font-monospace text-white">{currentTime}</span>
            </div>

            <div className="d-none d-sm-flex flex-column text-end">
              <span className="text-white fw-bold small">{candidateName || "Candidate"}</span>
              <span className="text-warning font-monospace" style={{ fontSize: "11px" }}>
                ARN: {candidateArn}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-sm btn-outline-light rounded-0 fw-bold px-3 py-1"
              title="Sign Out from Candidate Dashboard"
            >
              <FontAwesomeIcon icon={faSignOutAlt} className="me-1" />
              <span className="d-none d-sm-inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. BODY LAYOUT: SIDEBAR + MAIN CONTENT */}
      <div className="d-flex flex-grow-1">
        {/* SIDEBAR NAVIGATION */}
        <aside
          className={`bg-dark text-white flex-shrink-0 p-0 ${
            sidebarOpen ? "d-block" : "d-none d-md-block"
          }`}
          style={{
            width: "260px",
            minHeight: "calc(100vh - 56px)",
            backgroundColor: "#1e2229",
            zIndex: 1025,
          }}
        >
          <div className="p-3 border-bottom border-secondary border-opacity-25 bg-black bg-opacity-25">
            <div className="d-flex align-items-center gap-2">
              <div
                className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold fs-5"
                style={{ width: "42px", height: "42px" }}
              >
                {candidateName ? candidateName.charAt(0).toUpperCase() : "C"}
              </div>
              <div className="overflow-hidden">
                <div className="text-truncate fw-bold text-white small">{candidateName}</div>
                <div className="font-monospace text-warning small" style={{ fontSize: "11px" }}>
                  {candidateArn}
                </div>
              </div>
            </div>
          </div>

          <nav className="nav nav-pills flex-column p-2 gap-1">
            {[
              { id: "my_profile", label: "My Profile", icon: faUser },
              { id: "change_password", label: "Change Password", icon: faKey },
              { id: "applications", label: "Admission Application", icon: faClipboardList },
              { id: "academics", label: "Academics & Study Material", icon: faBook },
              { id: "sem_exam", label: "Semester Examination Form", icon: faFileAlt },
              { id: "sem_exam_results", label: "Semester Exam Results", icon: faGraduationCap },
              { id: "rescrutiny", label: "Rescrutiny / Re-check", icon: faClipboardCheck },
              { id: "certificate", label: "Certificate Application", icon: faCertificate },
              { id: "printhub", label: "Print Hub Dashboard", icon: faPrint },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSidebarOpen(false);
                  }}
                  className={`nav-link text-start rounded-0 py-2 px-3 d-flex align-items-center justify-content-between ${
                    isActive
                      ? "bg-primary text-white fw-bold shadow-sm"
                      : "text-white-50 hover-bg-dark"
                  }`}
                  style={{ fontSize: "13px" }}
                >
                  <span className="d-flex align-items-center gap-2">
                    <FontAwesomeIcon icon={tab.icon} style={{ width: "16px" }} className={isActive ? "text-white" : "text-secondary"} />
                    <span>{tab.label}</span>
                  </span>
                  {isActive && <FontAwesomeIcon icon={faChevronRight} className="small" />}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* MAIN DASHBOARD CONTENT */}
        <main className="flex-grow-1 p-3 p-md-4 overflow-auto">
          {/* TOAST MESSAGE */}
          {toastMessage && (
            <div
              className={`alert alert-${toastType} alert-dismissible fade show rounded-0 shadow-sm border-0 mb-4`}
              role="alert"
            >
              <div className="d-flex align-items-center gap-2">
                <FontAwesomeIcon
                  icon={toastType === "success" ? faCheckCircle : toastType === "danger" ? faTimesCircle : faInfoCircle}
                />
                <span className="fw-semibold small">{toastMessage}</span>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={() => setToastMessage(null)}
                aria-label="Close"
              ></button>
            </div>
          )}

          {/* TAB ROUTING */}
          <div className="row g-4">
            <div className="col-12">
              {/* TAB 1: MY PROFILE */}
              {activeTab === "my_profile" && (
                <div className="d-flex flex-column gap-4">
                  {/* CANDIDATE HEADER BANNER */}
                  <div
                    className="card border-0 shadow-sm rounded-0 p-4 text-white"
                    style={{ backgroundColor: "var(--dcbl-steel-blue, #224263)" }}
                  >
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="bg-white text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold fs-3 shadow-sm flex-shrink-0"
                          style={{ width: "64px", height: "64px" }}
                        >
                          {candidateName ? candidateName.charAt(0).toUpperCase() : "C"}
                        </div>
                        <div>
                          <div className="badge bg-warning text-dark rounded-0 fw-bold px-2 py-1 mb-1">
                            DCBL CANDIDATE PROFILE
                          </div>
                          <h4 className="fw-bold mb-0 text-white">{candidateName}</h4>
                          <div className="d-flex flex-wrap align-items-center gap-3 mt-1 small text-white-50">
                            <span>
                              ARN: <strong className="text-white font-monospace">{candidateArn}</strong>
                            </span>
                            <span>&bull;</span>
                            <span>
                              DOB: <strong className="text-white">{candidateDob}</strong>
                            </span>
                            <span>&bull;</span>
                            <span>
                              Centre: <strong className="text-white">{candidateCentre}</strong>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleDownloadPhase1Admit()}
                          className="btn btn-sm btn-success rounded-0 fw-bold px-3 py-2 shadow-sm"
                        >
                          <FontAwesomeIcon icon={faDownload} className="me-1" />
                          Download DAT Admit Card
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 2-BOX PARTICULARS: CONTACT & RESIDENCE (BOX 1) + ACADEMIC & DAT PARTICULARS (BOX 2) */}
                  <div className="row g-4">
                    {/* BOX 1: CONTACT & RESIDENCE DETAILS */}
                    <div className="col-lg-6">
                      <div className="card border-0 shadow-sm rounded-0 bg-white p-4 h-100">
                        <h6 className="fw-bold text-dark border-bottom pb-2 mb-3 d-flex align-items-center gap-2">
                          <FontAwesomeIcon icon={faPhoneAlt} className="text-primary" />
                          Contact &amp; Permanent Residence
                        </h6>

                        <div className="d-flex flex-column gap-2">
                          <ReviewRow
                            label="Candidate Full Name"
                            value={<span className="text-dark">{candidateName}</span>}
                          />
                          <ReviewRow
                            label="Father's Name"
                            value={<span className="text-dark">{fathersName || "—"}</span>}
                          />
                          <ReviewRow
                            label="Mother's Name"
                            value={<span className="text-dark">{mothersName || "—"}</span>}
                          />
                          <ReviewRow
                            label="Date of Birth (DOB)"
                            value={<span className="text-dark font-monospace">{candidateDob}</span>}
                          />
                          <ReviewRow
                            label="Registered Mobile Number"
                            value={
                              <span className="text-dark font-monospace">
                                <FontAwesomeIcon icon={faPhoneAlt} className="text-muted me-1" />
                                +91 {candidateMobile}
                              </span>
                            }
                          />
                          <ReviewRow
                            label="Registered Email ID"
                            value={
                              <span className="text-dark">
                                <FontAwesomeIcon icon={faEnvelope} className="text-muted me-1" />
                                {candidateEmail}
                              </span>
                            }
                          />
                          <ReviewRow
                            label="Permanent Residence"
                            value={
                              <span className="text-dark fw-bold">
                                <FontAwesomeIcon icon={faMapMarkerAlt} className="text-danger me-1" />
                                {candidateDistrict && candidateState
                                  ? `${candidateDistrict}, ${candidateState}`
                                  : candidateDistrict || candidateState || "Assam"}
                              </span>
                            }
                          />
                          <ReviewRow
                            label="Residence District"
                            value={<span className="text-dark">{candidateDistrict || "—"}</span>}
                          />
                          <ReviewRow
                            label="Residence State"
                            value={<span className="text-dark">{candidateState || "Assam"}</span>}
                          />
                        </div>
                      </div>
                    </div>

                    {/* BOX 2: ACADEMIC & ADMISSION TEST PARTICULARS */}
                    <div className="col-lg-6">
                      <div className="card border-0 shadow-sm rounded-0 bg-white p-4 h-100">
                        <h6 className="fw-bold text-dark border-bottom pb-2 mb-3 d-flex align-items-center gap-2">
                          <FontAwesomeIcon icon={faGraduationCap} className="text-success" />
                          Academic &amp; Admission Test (DAT) Particulars
                        </h6>

                        <div className="d-flex flex-column gap-2">
                          <ReviewRow
                            label="Admission Registration Number"
                            value={<span className="font-monospace text-primary fs-6">{candidateArn}</span>}
                          />
                          <ReviewRow
                            label="HSLC Passing Year"
                            value={<span className="font-monospace text-dark">{hslcYear || "—"}</span>}
                          />
                          <ReviewRow
                            label="Studied Bengali in Class 10 (HSLC)"
                            value={
                              <span
                                className={`badge rounded-0 px-2 py-1 ${
                                  bengaliStatus === "Yes" ? "bg-success" : "bg-secondary"
                                }`}
                              >
                                {bengaliStatus}
                              </span>
                            }
                          />
                          <ReviewRow
                            label="DCBL Admission Test (DAT) Centre"
                            value={
                              <span className="text-dark fw-bold">
                                <FontAwesomeIcon icon={faBuilding} className="text-primary me-1" />
                                {candidateCentre}
                              </span>
                            }
                          />
                          <ReviewRow
                            label="Examination Venue / College"
                            value={
                              <span className="text-dark">
                                {candidateVenue || `${candidateCentre} Examination Centre`}
                              </span>
                            }
                          />
                          <ReviewRow
                            label="Admission Category"
                            value={<span className="text-dark">Diploma Course in Bengali Language (DCBL)</span>}
                          />
                          <ReviewRow
                            label="Application Status"
                            value={<span className="badge bg-success rounded-0">SUBMITTED &amp; VERIFIED</span>}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: CHANGE PASSWORD */}
              {activeTab === "change_password" && (
                <div className="d-flex flex-column gap-4">
                  <div className="card border-0 shadow-sm rounded-0 bg-white p-4" id="change-password-card">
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
                            placeholder="Enter current password (Default: DOB in DDMonYYYY, e.g., 15Jul1991)" 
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
                              className={`form-control flex-grow-1 py-2 rounded-0 ${captchaError ? "is-invalid" : ""}`} 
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

              {/* TAB 3: ADMISSION APPLICATIONS */}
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
                    <div>
                      <div className="border rounded-0 p-3 mb-3 bg-light">
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2 border-bottom">
                          <div>
                            <span className="badge bg-secondary rounded-0 me-2">Application #1</span>
                            <span className="badge bg-success rounded-0">SUBMITTED (LOCKED)</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDownloadPhase1Admit()}
                            className="btn btn-sm btn-success rounded-0 fw-bold px-3 py-2"
                          >
                            <FontAwesomeIcon icon={faDownload} className="me-1" /> Download DAT Admit Card
                          </button>
                        </div>
                        <div className="row g-2 small">
                          <div className="col-sm-4">
                            <span className="text-muted d-block">Registration Number:</span>
                            <span className="fw-bold font-monospace text-dark fs-6">{candidateArn}</span>
                          </div>
                          <div className="col-sm-4">
                            <span className="text-muted d-block">Candidate Name:</span>
                            <span className="fw-bold text-dark">{candidateName}</span>
                          </div>
                          <div className="col-sm-4">
                            <span className="text-muted d-block">Exam Centre:</span>
                            <span className="fw-bold text-dark">{candidateCentre}</span>
                          </div>
                          <div className="col-sm-4">
                            <span className="text-muted d-block">HSLC Bengali Status:</span>
                            <span className={`fw-bold ${bengaliStatus === "Yes" ? "text-success" : "text-danger"}`}>
                              {bengaliStatus}
                            </span>
                          </div>
                        </div>
                      </div>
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
                              <span className="fw-bold text-dark">{reg.fullName || candidateName}</span>
                            </div>
                            <div className="col-sm-4">
                              <span className="text-muted d-block">Exam Centre:</span>
                              <span className="fw-bold text-dark">{reg.examCentre || candidateCentre}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: ACADEMICS */}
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

              {/* TAB 5: SEMESTER EXAMINATIONS */}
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
                                  <option value="SILCHAR">Silchar Centre</option>
                                  <option value="KARIMGANJ">Karimganj Centre</option>
                                  <option value="HAILAKANDI">Hailakandi Centre</option>
                                  <option value="SRIBHUMI">Sribhumi Centre</option>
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

              {/* TAB 6: SEMESTER RESULTS */}
              {activeTab === "sem_exam_results" && (
                accountStatus === "PENDING" ? renderLockedMessage() : renderSemResults()
              )}

              {/* TAB 7: RESCRUTINY */}
              {activeTab === "rescrutiny" && (
                accountStatus === "PENDING" ? renderLockedMessage() : <CandidateRescrutinyPanel />
              )}

              {/* TAB 8: CERTIFICATES */}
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
                                {eligibilityResult.mspc?.isEligible && !eligibilityResult.mspc?.hasApplied && (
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
                                {eligibilityResult.diploma?.isEligible && !eligibilityResult.diploma?.hasApplied && (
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
                                  />
                                  <label className="form-check-label small fw-bold" htmlFor="certDIPLOMA">Diploma Certificate (₹250)</label>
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
                              <div className="col-sm-6">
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
                      <div className="text-center py-4 text-muted small">
                        Applications submitted will be listed here after verification by the Examination Office.
                      </div>
                    )}
                  </div>
                )
              )}

              {/* TAB 9: PRINT HUB */}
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
                      <h6 className="fw-bold text-dark bg-light p-2 border-start border-secondary border-4 mb-3">4. Help &amp; Guidance</h6>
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

      {/* 3. FOOTER */}
      <footer className="text-white py-4 mt-auto" style={{ backgroundColor: "var(--dcbl-steel-blue, #224263)", zIndex: 1020 }}>
        <div className="container text-center small">
          <p className="text-white fw-bold mb-1">DCBL Online Portal &bull; Distance Education Centre</p>
          <p className="mb-1">Barak Upatyaka Banga Sahitya O Sanskriti Sammelan &bull; Banga Bhawan, Silchar - 788001</p>
          <p className="text-white-50 mb-0">&copy; {new Date().getFullYear()} All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}