
"use client";

import React, { useState, useEffect, useCallback, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faTimes,
  faSignOutAlt,
  faUser,
  faKey,
  faClipboardList,
  faBook,
  faFileAlt,
  faGraduationCap,
  faSearch,
  faCertificate,
  faPrint,
  faCheckCircle,
  faTimesCircle,
  faEye,
  faEyeSlash,
  faLock,
  faSync,
  faSpinner,
  faDownload,
  faArrowRight,
  faExclamationTriangle,
  faCalendarAlt,
  faBookOpen,
  faClipboardCheck,
  faInfoCircle,
} from "@fortawesome/free-solid-svg-icons";

// --- Types & Interfaces ---
interface UserSession {
  id?: string;
  name?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  role?: string;
  classRollNo?: string;
  registrationNo?: string;
  enrolmentNo?: string;
  session?: string;
}

interface StudentProfile {
  id?: string;
  fullName: string;
  classRollNumber: string;
  registrationNumber?: string;
  enrolmentNumber?: string;
  session?: string;
  fatherName?: string;
  motherName?: string;
  mobile?: string;
  email?: string;
  centre?: string;
  admissionStatus?: string;
}

interface RegistrationRecord {
  id?: string;
  registrationNo?: string;
  regdNo?: string;
  fullName?: string;
  examCentre?: string;
  submittedAt?: string;
  status?: string;
}

interface DatResult {
  published: boolean;
  resultStatus?: "SELECTED" | "NOT_SELECTED";
}

interface SemExamApplication {
  examType: string;
  examCentre: string;
  paymentUtr: string;
  paymentDate: string;
  papers?: string[];
  submittedAt?: string;
}

interface EligibilityData {
  yearOfPassing?: string;
  grade?: string;
  marksObtained?: number;
}

interface CertificateResult {
  mspc?: {
    isEligible: boolean;
    alreadyIssued: boolean;
    hasApplied: boolean;
    eligibilityData?: EligibilityData;
    application?: {
      certificateType: string;
      status: string;
      applicationNo: string;
      paymentUtr: string;
    };
  };
  diploma?: {
    isEligible: boolean;
    alreadyIssued: boolean;
    hasApplied: boolean;
    eligibilityData?: EligibilityData;
    application?: {
      certificateType: string;
      status: string;
      applicationNo: string;
      paymentUtr: string;
    };
  };
}

// Helper: Format Universal Date
function formatUniversalDate(date: Date): string {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

// Helper: Generate Random Security Captcha
function generateCaptchaString(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Review Row Component
function ReviewRow({ label, value }: { label: string; value: string | undefined }) {
  return (
    <div className="row py-1 border-bottom border-light">
      <div className="col-sm-5 text-muted small">{label}:</div>
      <div className="col-sm-7 fw-bold small text-dark">{value || "—"}</div>
    </div>
  );
}

// Candidate Rescrutiny Panel Component
function CandidateRescrutinyPanel() {
  const [semester, setSemester] = useState("FIRST");
  const [papers, setPapers] = useState<string[]>([]);
  const [utr, setUtr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const togglePaper = (p: string) => {
    setPapers((prev) => (prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]));
  };

  const handleRescrutinySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 1000);
  };

  return (
    <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
      <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-3">
        <FontAwesomeIcon icon={faSearch} className="text-secondary fs-4" />
        <div>
          <h5 className="fw-bold text-dark mb-0">Re-scrutiny (Re-checking) Application</h5>
          <small className="text-muted">Apply for verification and re-checking of semester evaluation</small>
        </div>
      </div>
      {submitted ? (
        <div className="alert alert-success rounded-0 p-4 border-0">
          <h6 className="fw-bold mb-1">
            <FontAwesomeIcon icon={faCheckCircle} className="me-2" /> Application Submitted Successfully
          </h6>
          <p className="small mb-0">Your re-scrutiny request and fee particulars (UTR: {utr}) have been registered for official processing.</p>
        </div>
      ) : (
        <form onSubmit={handleRescrutinySubmit} className="d-flex flex-column gap-3" style={{ maxWidth: "600px" }}>
          <div>
            <label className="form-label fw-bold small text-dark">Select Semester *</label>
            <select className="form-select rounded-0" value={semester} onChange={(e) => setSemester(e.target.value)}>
              <option value="FIRST">First Semester</option>
              <option value="SECOND">Second Semester</option>
            </select>
          </div>
          <div>
            <label className="form-label fw-bold small text-dark mb-2">Select Papers for Re-scrutiny (₹100 per paper) *</label>
            <div className="d-flex flex-wrap gap-3">
              {["Paper-I", "Paper-II", "Paper-III", "Paper-IV"].map((p) => (
                <div className="form-check" key={p}>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id={`rescrutiny_${p}`}
                    checked={papers.includes(p)}
                    onChange={() => togglePaper(p)}
                  />
                  <label className="form-check-label small" htmlFor={`rescrutiny_${p}`}>
                    {p}
                  </label>
                </div>
              ))}
            </div>
            <div className="mt-2 small text-muted">
              Total Applicable Fee: <span className="fw-bold text-success font-monospace">₹{papers.length * 100}</span>
            </div>
          </div>
          <div>
            <label className="form-label fw-bold small text-dark">Payment UTR / Ref No. *</label>
            <input
              type="text"
              className="form-control rounded-0 font-monospace"
              placeholder="Enter transaction reference"
              value={utr}
              onChange={(e) => setUtr(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={submitting || papers.length === 0 || !utr.trim()}
            className="btn btn-primary rounded-0 fw-bold px-4 py-2"
          >
            {submitting ? (
              <>
                <FontAwesomeIcon icon={faSpinner} spin className="me-2" /> Submitting...
              </>
            ) : (
              "Submit Re-scrutiny Application"
            )}
          </button>
        </form>
      )}
    </div>
  );
}

// Inner Dashboard Content
function CandidateDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Navigation & Drawer
  const [activeTab, setActiveTab] = useState<string>("profile");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");

  // Toast
  const [toast, setToast] = useState<{ message: string; type: "success" | "danger" } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "danger" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Authentication & Candidate Identity
  const [user, setUser] = useState<UserSession>({
    name: "Sunayana Paul",
    fullName: "Sunayana Paul",
    email: "sunayana.paul@example.com",
    phone: "9876543210",
    role: "CANDIDATE",
    classRollNo: "10238",
    registrationNo: "DAT26-0526",
    enrolmentNo: "DEC202627238",
    session: "2026-2027",
  });
  const [accountStatus] = useState<"ACTIVE" | "PENDING">("ACTIVE");

  // Profile / Admissions
  const [student, setStudent] = useState<StudentProfile | null>({
    fullName: "Sunayana Paul",
    classRollNumber: "10238",
    registrationNumber: "DAT26-0526",
    enrolmentNumber: "DEC202627238",
    session: "2026-2027",
    fatherName: "Subhash Paul",
    motherName: "Anima Paul",
    mobile: "9876543210",
    email: "sunayana.paul@example.com",
    centre: "SILCHAR",
    admissionStatus: "ADMITTED",
  });

  const [registrations] = useState<RegistrationRecord[]>([
    {
      id: "reg-1",
      registrationNo: "DAT26-0526",
      regdNo: "DAT26-0526",
      fullName: "Sunayana Paul",
      examCentre: "SILCHAR",
      submittedAt: new Date().toISOString(),
      status: "VERIFIED",
    },
  ]);

  const [datResult] = useState<DatResult>({
    published: true,
    resultStatus: "SELECTED",
  });
  const [checkingDat] = useState(false);
  const examName = "Admission Test 2026";

  // Active Identifiers for Strict Session Isolation
  const activeCrn = useMemo(() => student?.classRollNumber || user.classRollNo || "10238", [student, user]);
  const activeArn = useMemo(() => student?.registrationNumber || user.registrationNo || "DAT26-0526", [student, user]);
  const activePen = useMemo(() => student?.enrolmentNumber || user.enrolmentNo || "DEC202627238", [student, user]);
  const activeSession = useMemo(() => student?.session || user.session || "2026-2027", [student, user]);

  // Synchronize candidate session into storage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const existing = localStorage.getItem("dcbl_auth_user");
      if (existing) {
        try {
          const parsed = JSON.parse(existing);
          setUser(parsed);
        } catch {
          // keep default mock profile
        }
      }
      localStorage.setItem(
        "dcbl_user_session",
        JSON.stringify({
          crn: activeCrn,
          arn: activeArn,
          pen: activePen,
          session: activeSession,
          name: user.fullName || user.name || "Sunayana Paul",
        })
      );
    }
  }, [activeCrn, activeArn, activePen, activeSession, user]);

  // Live IST Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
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

  // Sync Tab from Query Params
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Password Update State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPasswordUI, setShowCurrentPasswordUI] = useState(false);
  const [showNewPasswordUI, setShowNewPasswordUI] = useState(false);
  const [showConfirmPasswordUI, setShowConfirmPasswordUI] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [captchaText, setCaptchaText] = useState(generateCaptchaString());
  const [userCaptcha, setUserCaptcha] = useState("");
  const [captchaError, setCaptchaError] = useState("");

  const refreshCaptcha = () => {
    setCaptchaText(generateCaptchaString());
    setUserCaptcha("");
    setCaptchaError("");
  };

  const passValidation = useMemo(() => {
    const minLength = newPassword.length >= 8;
    const hasLowercase = /[a-z]/.test(newPassword);
    const hasUppercase = /[A-Z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    const isValid = minLength && hasLowercase && hasUppercase && hasNumber;
    return { minLength, hasLowercase, hasUppercase, hasNumber, isValid };
  }, [newPassword]);

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passValidation.isValid) {
      showToast("Password does not meet the specified security criteria", "danger");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("New password and confirm password do not match", "danger");
      return;
    }
    if (userCaptcha.trim() !== captchaText.trim()) {
      setCaptchaError("Captcha verification failed. Please enter exact characters.");
      return;
    }
    setPasswordLoading(true);
    setTimeout(() => {
      setPasswordLoading(false);
      showToast("Password updated successfully!", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      refreshCaptcha();
    }, 1200);
  };

  // Semester Examination Application State
  const cleanMainExamTitle = "DCBL First Semester Examination (Chance 1 - 1R0327)";
  const [rollNumberInput, setRollNumberInput] = useState(activeCrn);
  const [rollLookupLoading, setRollLookupLoading] = useState(false);
  const [rollLookupError, setRollLookupError] = useState("");
  const [ownershipDenied, setOwnershipDenied] = useState(false);

  const [semExamApp, setSemExamApp] = useState<SemExamApplication | null>(null);
  const [examStep, setExamStep] = useState<1 | 2 | 3>(1);
  const [examType, setExamType] = useState<"REGULAR" | "ARREARS" | "BOTH">("REGULAR");
  const [isArrearsBatchOnly] = useState(false);
  const [regularSemesterConfig] = useState<"FIRST" | "SECOND">("FIRST");
  const [arrearsPapers, setArrearsPapers] = useState<string[]>([]);
  const [examCentreRegular, setExamCentreRegular] = useState("SILCHAR");
  const [paymentUtr, setPaymentUtr] = useState("");
  const [payDay, setPayDay] = useState("10");
  const [payMonth, setPayMonth] = useState("02");
  const [payYear, setPayYear] = useState("2027");
  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const totalCalculatedFee = useMemo(() => {
    if (examType === "REGULAR") return 400;
    if (examType === "ARREARS") return arrearsPapers.length * 150;
    if (examType === "BOTH") return 400 + arrearsPapers.length * 150;
    return 400;
  }, [examType, arrearsPapers]);

  const isReadyForReview = useMemo(() => {
    if (!declarationChecked) return false;
    if (!paymentUtr.trim()) return false;
    if ((examType === "ARREARS" || examType === "BOTH") && arrearsPapers.length === 0) return false;
    return true;
  }, [declarationChecked, paymentUtr, examType, arrearsPapers]);

  const handleToggleArrearsPaper = (paper: string) => {
    setArrearsPapers((prev) => (prev.includes(paper) ? prev.filter((p) => p !== paper) : [...prev, paper]));
  };

  const handleFetchStudentByRoll = () => {
    setRollLookupLoading(true);
    setRollLookupError("");
    setOwnershipDenied(false);

    setTimeout(() => {
      setRollLookupLoading(false);
      // Strictly enforce matching active student roll
      if (rollNumberInput.trim() !== activeCrn) {
        setOwnershipDenied(true);
        setRollLookupError("You are only permitted to access your own registered Class Roll Number.");
        return;
      }
      setStudent((prev) => prev || { fullName: user.fullName || "Sunayana Paul", classRollNumber: activeCrn });
    }, 500);
  };

  const handleResetRollLookup = () => {
    setRollNumberInput(activeCrn);
  };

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
        papers: arrearsPapers,
        submittedAt: new Date().toISOString(),
      });
      setExamStep(3);
      showToast("Semester Examination Form Submitted Successfully!", "success");
    }, 1000);
  };

  // Certificate Application State
  const [certificateSubTab, setCertificateSubTab] = useState<"check" | "apply" | "status">("check");
  const [classRollInput, setClassRollInput] = useState(activeCrn);
  const [eligibilityChecking, setEligibilityChecking] = useState(false);
  const [eligibilityError, setEligibilityError] = useState("");
  const [eligibilityResult, setEligibilityResult] = useState<CertificateResult | null>({
    mspc: {
      isEligible: true,
      alreadyIssued: false,
      hasApplied: false,
      eligibilityData: { yearOfPassing: "2027", grade: "A+", marksObtained: 342 },
    },
    diploma: {
      isEligible: true,
      alreadyIssued: false,
      hasApplied: false,
      eligibilityData: { yearOfPassing: "2027", grade: "A+", marksObtained: 342 },
    },
  });

  const [targetCertType, setTargetCertType] = useState<"MSPC" | "DIPLOMA">("MSPC");
  const [certPaymentUtr, setCertPaymentUtr] = useState("");
  const [certPayDay, setCertPayDay] = useState("15");
  const [certPayMonth, setCertPayMonth] = useState("09");
  const [certPayYear, setCertPayYear] = useState("2027");
  const [certDeclChecked, setCertDeclChecked] = useState(false);
  const [certSubmitting, setCertSubmitting] = useState(false);

  const isCertFormValid = useMemo(() => {
    return certDeclChecked && certPaymentUtr.trim().length > 0 && certPayDay && certPayMonth && certPayYear;
  }, [certDeclChecked, certPaymentUtr, certPayDay, certPayMonth, certPayYear]);

  const handleCheckEligibility = () => {
    setEligibilityChecking(true);
    setEligibilityError("");
    setTimeout(() => {
      setEligibilityChecking(false);
      if (classRollInput.trim() !== activeCrn) {
        setEligibilityError("Please verify using your own authenticated Class Roll Number.");
        return;
      }
      setEligibilityResult({
        mspc: {
          isEligible: true,
          alreadyIssued: false,
          hasApplied: false,
          eligibilityData: { yearOfPassing: "2027", grade: "A+", marksObtained: 342 },
        },
        diploma: {
          isEligible: true,
          alreadyIssued: false,
          hasApplied: false,
          eligibilityData: { yearOfPassing: "2027", grade: "A+", marksObtained: 342 },
        },
      });
    }, 600);
  };

  const handleSubmitCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCertFormValid) return;
    setCertSubmitting(true);
    setTimeout(() => {
      setCertSubmitting(false);
      showToast(`${targetCertType} Certificate Application Submitted!`, "success");
      setCertificateSubTab("status");
    }, 1000);
  };

  // Print Hub Dropdown Selections (11 Chances)
  const [selectedExamApp, setSelectedExamApp] = useState("1");
  const [selectedExamAdmit, setSelectedExamAdmit] = useState("1");
  const [selectedExamMark, setSelectedExamMark] = useState("1");
  const [selectedExamRecheckPMS, setSelectedExamRecheckPMS] = useState("1");

  // Document Helpers
  const regNoOf = (r: RegistrationRecord) => r.registrationNo || r.regdNo || activeArn;

  const handleDownloadPhase1Admit = (reg: RegistrationRecord) => {
    const targetArn = regNoOf(reg);
    window.open(`/candidate/documents/dat-admit-card?arn=${targetArn}`, "_blank");
  };

  const handleDownloadSemAdmit = (exam: string) => {
    window.open(`/candidate/documents/sem-admit-card?exam=1&crn=${activeCrn}&type=${exam}`, "_blank");
  };

  const openRegistrationForm = () => {
    router.push("/candidate/admission/register");
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("dcbl_auth_user");
    }
    router.push("/candidate/login");
  };

  const renderLockedMessage = () => (
    <div className="alert alert-warning rounded-0 p-4 border-0">
      <h6 className="fw-bold mb-1">
        <FontAwesomeIcon icon={faLock} className="me-2" /> Section Locked
      </h6>
      <p className="small mb-0">Your profile status is currently pending administrative verification. Please contact the portal Help Desk.</p>
    </div>
  );

  const renderSemResults = () => (
    <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
      <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-3">
        <FontAwesomeIcon icon={faGraduationCap} className="text-success fs-4" />
        <div>
          <h5 className="fw-bold text-dark mb-0">DCBL Semester Examination Results</h5>
          <small className="text-muted">Provisional Marks Breakdown &amp; Performance</small>
        </div>
      </div>
      <div className="table-responsive">
        <table className="table table-bordered table-sm small align-middle mb-3">
          <thead className="table-light">
            <tr>
              <th>Exam Chance</th>
              <th>Roll Number</th>
              <th>Paper-I</th>
              <th>Paper-II</th>
              <th>Paper-III</th>
              <th>Paper-IV</th>
              <th>Total Marks</th>
              <th>Result</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1st (1R0327)</td>
              <td className="font-monospace fw-bold">DCBL1R0327-{activeCrn}</td>
              <td>72/100</td>
              <td>68/100</td>
              <td>75/100</td>
              <td>80/100</td>
              <td className="fw-bold text-success font-monospace">295/400</td>
              <td>
                <span className="badge bg-success rounded-0">PASSED</span>
              </td>
              <td>
                <button
                  type="button"
                  onClick={() => window.open(`/candidate/documents/sem-mark-sheets?exam=1&crn=${activeCrn}`, "_blank")}
                  className="btn btn-sm btn-outline-primary rounded-0 py-0 px-2 fw-bold"
                >
                  <FontAwesomeIcon icon={faPrint} className="me-1" /> View PMS
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="min-vh-100 d-flex flex-column bg-light" style={{ fontFamily: "sans-serif" }}>
      {/* Toast Notification */}
      {toast && (
        <div
          className={`position-fixed top-0 end-0 m-3 alert alert-${toast.type} rounded-0 shadow-lg border-0 py-2 px-3`}
          style={{ zIndex: 1060 }}
        >
          {toast.message}
        </div>
      )}

      {/* TOP BAR */}
      <div className="py-2 px-3 text-white small" style={{ backgroundColor: "var(--dcbl-steel-blue, #224263)" }}>
        <div className="container-fluid d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <span className="fw-semibold">Help Desk:</span>{" "}
            <a href="tel:7002854548" className="text-white text-decoration-none fw-bold">
              70028 54548
            </a>{" "}
            <span className="opacity-75">(11 AM - 3 PM, Working Days)</span>
          </div>
          <div className="font-monospace small">
            <span className="opacity-75 me-1">IST:</span> {currentTime}
          </div>
        </div>
      </div>

      {/* STICKY HEADER */}
      <header className="sticky-top shadow-sm py-2" style={{ backgroundColor: "var(--dcbl-cream, #fbfbf7)", zIndex: 1030 }}>
        <div className="container-fluid d-flex align-items-center justify-content-between">
          <button className="btn btn-outline-secondary d-md-none rounded-0" onClick={() => setDrawerOpen(!drawerOpen)}>
            <FontAwesomeIcon icon={drawerOpen ? faTimes : faBars} />
          </button>
          <div className="mx-auto text-center">
            <img src="/brand-name-dcbl-portal.png" alt="DCBL Portal" className="img-fluid" style={{ maxHeight: "58px" }} />
          </div>
          <button
            className="btn btn-outline-danger btn-sm rounded-0 fw-bold d-none d-md-flex align-items-center gap-1"
            onClick={handleLogout}
          >
            <FontAwesomeIcon icon={faSignOutAlt} /> Logout
          </button>
        </div>
      </header>

      {/* DASHBOARD BODY */}
      <div className="container-fluid flex-grow-1 py-4">
        <div className="row g-4">
          {/* SIDEBAR NAVIGATION */}
          <aside className={`col-md-3 col-lg-2 d-md-block ${drawerOpen ? "d-block" : "d-none d-md-block"}`}>
            <div className="card border-0 shadow-sm rounded-0 bg-white p-3 mb-3">
              <div className="text-center pb-3 border-bottom">
                <div
                  className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center fw-bold fs-4 mb-2 shadow-sm"
                  style={{ width: "56px", height: "56px" }}
                >
                  {(user.fullName || user.name || "S").charAt(0)}
                </div>
                <h6 className="fw-bold text-dark mb-0 text-truncate">{user.fullName || user.name}</h6>
                <small className="text-muted font-monospace d-block">CRN: {activeCrn}</small>
              </div>

              <div className="nav flex-column nav-pills mt-2 gap-1">
                {[
                  { id: "profile", label: "My Profile", icon: faUser },
                  { id: "password", label: "Change Password", icon: faKey },
                  { id: "applications", label: "Admission Registration", icon: faClipboardList },
                  { id: "academics", label: "Academics & Study", icon: faBook },
                  { id: "sem_exam", label: "Semester Exam Form", icon: faFileAlt },
                  { id: "sem_exam_results", label: "Semester Results", icon: faGraduationCap },
                  { id: "rescrutiny", label: "Re-scrutiny (Recheck)", icon: faSearch },
                  { id: "certificate", label: "MSPC & Diploma", icon: faCertificate },
                  { id: "printhub", label: "Print Hub (Documents)", icon: faPrint },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setDrawerOpen(false);
                    }}
                    className={`nav-link text-start rounded-0 fw-semibold d-flex align-items-center gap-2 py-2 px-3 ${
                      activeTab === item.id ? "active bg-primary text-white" : "text-dark bg-transparent"
                    }`}
                  >
                    <FontAwesomeIcon icon={item.icon} style={{ width: "16px" }} />
                    <span className="small">{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="pt-3 mt-3 border-top d-md-none">
                <button onClick={handleLogout} className="btn btn-danger btn-sm w-100 rounded-0 fw-bold">
                  <FontAwesomeIcon icon={faSignOutAlt} className="me-1" /> Logout
                </button>
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT AREA */}
          <main className="col-md-9 col-lg-10">
          
          
            {/* PROFILE TAB */}
            {activeTab === "profile" && (
              <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-4">
                  <FontAwesomeIcon icon={faUser} className="text-primary fs-4" />
                  <div>
                    <h5 className="fw-bold text-dark mb-0">Candidate Profile</h5>
                    <small className="text-muted">Personal &amp; Enrolment Identifiers</small>
                  </div>
                </div>
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="border p-3 rounded-0 bg-light">
                      <span className="text-muted small d-block">Candidate Full Name:</span>
                      <span className="fw-bold text-dark fs-6">{student?.fullName || user.fullName}</span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="border p-3 rounded-0 bg-light">
                      <span className="text-muted small d-block">Class Roll Number (CRN):</span>
                      <span className="fw-bold font-monospace text-primary fs-6">{activeCrn}</span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="border p-3 rounded-0 bg-light">
                      <span className="text-muted small d-block">Admission Regd. Number (ARN):</span>
                      <span className="fw-bold font-monospace text-dark fs-6">{activeArn}</span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="border p-3 rounded-0 bg-light">
                      <span className="text-muted small d-block">Programme Enrolment Number (PEN):</span>
                      <span className="fw-bold font-monospace text-dark fs-6">{activePen}</span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="border p-3 rounded-0 bg-light">
                      <span className="text-muted small d-block">Academic Session:</span>
                      <span className="fw-bold text-dark">{activeSession}</span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="border p-3 rounded-0 bg-light">
                      <span className="text-muted small d-block">Exam Centre:</span>
                      <span className="fw-bold text-dark">{student?.centre || "SILCHAR"}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PASSWORD TAB */}
            {activeTab === "password" && (
              <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
                <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-4">
                  <FontAwesomeIcon icon={faKey} className="text-primary fs-4" />
                  <div>
                    <h5 className="fw-bold text-dark mb-0">Change Account Password</h5>
                    <small className="text-muted">Ensure your account password remains confidential</small>
                  </div>
                </div>
                <form onSubmit={handleUpdatePassword} className="d-flex flex-column gap-3" style={{ maxWidth: "600px" }}>
                  <div>
                    <label className="form-label fw-bold small text-dark">Current Password *</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-secondary border-opacity-25">
                        <FontAwesomeIcon icon={faLock} className="text-secondary" />
                      </span>
                      <input
                        type={showCurrentPasswordUI ? "text" : "password"}
                        className="form-control"
                        placeholder="Enter current password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowCurrentPasswordUI(!showCurrentPasswordUI)}
                      >
                        <FontAwesomeIcon icon={showCurrentPasswordUI ? faEyeSlash : faEye} />
                      </button>
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-bold small text-dark">New Password *</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-secondary border-opacity-25">
                          <FontAwesomeIcon icon={faLock} className="text-secondary" />
                        </span>
                        <input
                          type={showNewPasswordUI ? "text" : "password"}
                          className={`form-control ${
                            newPassword.length > 0 ? (passValidation.isValid ? "is-valid" : "is-invalid") : ""
                          }`}
                          placeholder="Enter new password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => setShowNewPasswordUI(!showNewPasswordUI)}
                        >
                          <FontAwesomeIcon icon={showNewPasswordUI ? faEyeSlash : faEye} />
                        </button>
                      </div>

                      {/* Live Visual Password Criteria Checklist */}
                      <div className="mt-2 p-2 border border-secondary border-opacity-25 rounded-2 bg-light">
                        <small className="fw-semibold text-dark d-block mb-1">Your password must have:</small>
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
                          className={`form-control ${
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
                          className="btn btn-outline-secondary py-2 px-3"
                          title="Refresh Captcha"
                        >
                          <FontAwesomeIcon icon={faSync} />
                        </button>
                        <input
                          type="text"
                          className={`form-control flex-grow-1 py-2 ${captchaError ? "is-invalid" : ""}`}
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

                  {/* Submit Action Button */}
                  <div className="mt-4 text-center d-flex flex-column align-items-center gap-3">
                    <button
                      type="submit"
                      className={`btn btn-lg fw-bold px-5 py-2 ${
                        passValidation.isValid && userCaptcha.trim().length > 0 && currentPassword.trim().length > 0
                          ? "btn-primary shadow-sm"
                          : "btn-secondary opacity-75"
                      }`}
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
            )}

            {/* ADMISSION REGISTRATION TAB */}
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
                            <span className="fw-bold text-dark">
                              {reg.submittedAt ? formatUniversalDate(new Date(reg.submittedAt)) : "—"}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {!checkingDat && datResult?.published && (
                      <div className="mt-4 pt-3 border-top">
                        <h6 className="fw-bold text-dark mb-2">Admission Test (DAT) Result</h6>
                        {datResult.resultStatus?.toUpperCase() === "SELECTED" ? (
                          <div className="alert alert-success rounded-0 mb-0 border-0">
                            <h6 className="fw-bold mb-1">
                              <FontAwesomeIcon icon={faCheckCircle} className="me-2" />
                              Congratulations, SELECTED!
                            </h6>
                            <p className="small mb-2">You are eligible to complete the final admission process.</p>
                            <button
                              type="button"
                              onClick={() => setActiveTab("profile")}
                              className="btn btn-success btn-sm fw-bold rounded-0 px-3 py-2"
                            >
                              View Admitted Profile <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                            </button>
                          </div>
                        ) : (
                          <div className="alert alert-danger rounded-0 mb-0 border-0 py-2">
                            <h6 className="fw-bold mb-0">
                              <FontAwesomeIcon icon={faTimes} className="me-2" />
                              NOT SELECTED
                            </h6>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ACADEMICS TAB */}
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
                    Access official study material, prescribed syllabus, academic project guidelines, and assignments provided by the
                    Sammelan.
                  </p>
                  <div className="row g-3">
                    {[
                      {
                        name: "Academic Calendar",
                        desc: "Session timeline, exam schedules, and holidays",
                        url: "https://barakbanga.in/dcbl-calendar.html",
                        icon: faCalendarAlt,
                      },
                      {
                        name: "Syllabus",
                        desc: "Detailed course structure for 1st & 2nd Semesters",
                        url: "https://barakbanga.in/dcbl-syllabus.html",
                        icon: faBookOpen,
                      },
                      {
                        name: "Textbooks",
                        desc: "Digital study material and reference texts",
                        url: "https://barakbanga.in/dcbl-textbooks.html",
                        icon: faBook,
                      },
                      {
                        name: "Kapalkundala (Novel)",
                        desc: "Bankim Chandra Chattopadhyay's classic text",
                        url: "https://barakbanga.in/dcbl-kk.html",
                        icon: faBookOpen,
                      },
                      {
                        name: "Assignments",
                        desc: "Internal assessment questions and submission instructions",
                        url: "https://barakbanga.in/dcbl-assignments.html",
                        icon: faClipboardCheck,
                      },
                      {
                        name: "Academic Project",
                        desc: "Project topics, guidelines, and evaluation scheme",
                        url: "https://barakbanga.in/dcbl-project.html",
                        icon: faFileAlt,
                      },
                      {
                        name: "Previous Questions",
                        desc: "Past year examination question papers",
                        url: "https://barakbanga.in/calendar.html",
                        icon: faFileAlt,
                      },
                      {
                        name: "Notice Board",
                        desc: "Latest academic announcements & notifications",
                        url: "https://barakbanga.in/dcbl-notices.html",
                        icon: faInfoCircle,
                      },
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

            {/* SEMESTER EXAM FORM TAB */}
            {activeTab === "sem_exam" &&
              (accountStatus === "PENDING" ? (
                renderLockedMessage()
              ) : (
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
                            placeholder="e.g. 10238"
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
                          <button type="button" onClick={handleResetRollLookup} className="btn btn-sm btn-outline-secondary rounded-0">
                            Reset Roll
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
                              <span className="fw-bold text-dark">
                                {semExamApp?.paymentDate || `${payDay}/${payMonth}/${payYear}`}
                              </span>
                            </div>
                          </div>
                          <div className="d-flex flex-wrap gap-2 pt-2 border-top">
                            <button
                              type="button"
                              onClick={() => handleDownloadSemAdmit("REGULAR")}
                              className="btn btn-primary btn-sm fw-bold px-3 py-2 rounded-0"
                            >
                              <FontAwesomeIcon icon={faDownload} className="me-1" /> Download Admit Card
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveTab("sem_exam_results")}
                              className="btn btn-outline-secondary btn-sm fw-bold px-3 py-2 rounded-0"
                            >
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
                          <div className="bg-light p-3 border mb-3">
                            <ReviewRow label="Candidate Name" value={student.fullName} />
                            <ReviewRow label="Class Roll Number" value={student.classRollNumber} />
                            <ReviewRow label="Examination Category" value={examType} />
                            {(examType === "ARREARS" || examType === "BOTH") && (
                              <ReviewRow label="Arrears Papers" value={arrearsPapers.join(", ")} />
                            )}
                            <ReviewRow label="Examination Centre" value={examCentreRegular} />
                            <ReviewRow label="Total Examination Fee" value={`₹${totalCalculatedFee}`} />
                            <ReviewRow label="Payment Reference (UTR)" value={paymentUtr} />
                            <ReviewRow label="Payment Date" value={`${payDay}/${payMonth}/${payYear}`} />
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
              ))}

            {/* SEMESTER RESULTS TAB */}
            {activeTab === "sem_exam_results" &&
              (accountStatus === "PENDING" ? renderLockedMessage() : renderSemResults())}

            {/* RESCRUTINY TAB */}
            {activeTab === "rescrutiny" &&
              (accountStatus === "PENDING" ? renderLockedMessage() : <CandidateRescrutinyPanel />)}

            {/* CERTIFICATE TAB */}
            {activeTab === "certificate" &&
              (accountStatus === "PENDING" ? (
                renderLockedMessage()
              ) : (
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
                      className={`btn btn-sm rounded-0 fw-bold ${
                        certificateSubTab === "check" ? "btn-dark" : "btn-outline-dark"
                      }`}
                    >
                      Check Eligibility
                    </button>
                    <button
                      type="button"
                      onClick={() => setCertificateSubTab("apply")}
                      className={`btn btn-sm rounded-0 fw-bold ${
                        certificateSubTab === "apply" ? "btn-dark" : "btn-outline-dark"
                      }`}
                    >
                      Apply Online
                    </button>
                    <button
                      type="button"
                      onClick={() => setCertificateSubTab("status")}
                      className={`btn btn-sm rounded-0 fw-bold ${
                        certificateSubTab === "status" ? "btn-dark" : "btn-outline-dark"
                      }`}
                    >
                      Application Status
                    </button>
                  </div>

                  {/* Subtab: Check Eligibility */}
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
                                <span
                                  className={`badge ${
                                    eligibilityResult.mspc?.isEligible ? "bg-success" : "bg-danger"
                                  } rounded-0 mb-2`}
                                >
                                  {eligibilityResult.mspc?.isEligible ? "ELIGIBLE" : "NOT ELIGIBLE"}
                                </span>
                                {eligibilityResult.mspc?.isEligible && (
                                  <div className="small text-muted">
                                    <div>
                                      Year of Passing: <strong>{eligibilityResult.mspc.eligibilityData?.yearOfPassing || "—"}</strong>
                                    </div>
                                    <div>
                                      Grade: <strong>{eligibilityResult.mspc.eligibilityData?.grade || "—"}</strong>
                                    </div>
                                  </div>
                                )}
                              </div>
                              {eligibilityResult.mspc?.alreadyIssued ? (
                                <div className="alert alert-danger rounded-0 mt-3 mb-0 border-0 p-2 fw-bold" style={{ fontSize: "12px" }}>
                                  <FontAwesomeIcon icon={faExclamationTriangle} className="me-1" />
                                  Certificate already issued. Please contact the Office for any query regarding the Certificate.
                                </div>
                              ) : (
                                eligibilityResult.mspc?.isEligible &&
                                !eligibilityResult.mspc?.hasApplied && (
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
                                )
                              )}
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="border p-3 rounded-0 bg-light h-100 d-flex flex-column justify-content-between">
                              <div>
                                <h6 className="fw-bold text-dark">Diploma Certificate</h6>
                                <p className="small text-muted mb-2">Original Diploma Award Document</p>
                                <span
                                  className={`badge ${
                                    eligibilityResult.diploma?.isEligible ? "bg-success" : "bg-danger"
                                  } rounded-0 mb-2`}
                                >
                                  {eligibilityResult.diploma?.isEligible ? "ELIGIBLE" : "NOT ELIGIBLE"}
                                </span>
                                {eligibilityResult.diploma?.isEligible && (
                                  <div className="small text-muted">
                                    <div>
                                      Year of Passing:{" "}
                                      <strong>{eligibilityResult.diploma.eligibilityData?.yearOfPassing || "—"}</strong>
                                    </div>
                                    <div>
                                      Grade: <strong>{eligibilityResult.diploma.eligibilityData?.grade || "—"}</strong>
                                    </div>
                                  </div>
                                )}
                              </div>
                              {eligibilityResult.diploma?.alreadyIssued ? (
                                <div className="alert alert-danger rounded-0 mt-3 mb-0 border-0 p-2 fw-bold" style={{ fontSize: "12px" }}>
                                  <FontAwesomeIcon icon={faExclamationTriangle} className="me-1" />
                                  Certificate already issued. Please contact the Office for any query regarding the Certificate.
                                </div>
                              ) : (
                                eligibilityResult.diploma?.isEligible &&
                                !eligibilityResult.diploma?.hasApplied && (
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
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Subtab: Apply Online */}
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
                                  disabled={
                                    !eligibilityResult.mspc?.isEligible ||
                                    eligibilityResult.mspc?.hasApplied ||
                                    eligibilityResult.mspc?.alreadyIssued
                                  }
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
                                  disabled={
                                    !eligibilityResult.diploma?.isEligible ||
                                    eligibilityResult.diploma?.hasApplied ||
                                    eligibilityResult.diploma?.alreadyIssued
                                  }
                                />
                                <label className="form-check-label small fw-bold" htmlFor="certDIPLOMA">
                                  Diploma Certificate (₹250)
                                </label>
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
                                <input
                                  type="text"
                                  placeholder="DD"
                                  maxLength={2}
                                  className="form-control rounded-0 text-center"
                                  value={certPayDay}
                                  onChange={(e) => setCertPayDay(e.target.value)}
                                  required
                                />
                                <input
                                  type="text"
                                  placeholder="MM"
                                  maxLength={2}
                                  className="form-control rounded-0 text-center"
                                  value={certPayMonth}
                                  onChange={(e) => setCertPayMonth(e.target.value)}
                                  required
                                />
                                <input
                                  type="text"
                                  placeholder="YYYY"
                                  maxLength={4}
                                  className="form-control rounded-0 text-center"
                                  value={certPayYear}
                                  onChange={(e) => setCertPayYear(e.target.value)}
                                  required
                                />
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
                              {certSubmitting ? (
                                <>
                                  <FontAwesomeIcon icon={faSpinner} spin className="me-2" /> Submitting...
                                </>
                              ) : (
                                "Submit Certificate Application"
                              )}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}

                  {/* Subtab: Application Status */}
                  {certificateSubTab === "status" && (
                    <div>
                      {eligibilityResult?.mspc?.application || eligibilityResult?.diploma?.application ? (
                        <div className="d-flex flex-column gap-3">
                          {[eligibilityResult.mspc?.application, eligibilityResult.diploma?.application]
                            .filter(Boolean)
                            .map((app, i) => (
                              <div key={i} className="border p-3 bg-light rounded-0">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                  <h6 className="fw-bold text-dark mb-0">
                                    {app?.certificateType === "MSPC" ? "Mark Sheet (MSPC)" : "Diploma Certificate"}
                                  </h6>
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
              ))}

            {/* PRINT HUB TAB (MY DOCUMENTS) */}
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
                    <div className="list-group list-group-flush border rounded-0">
                      <div className="list-group-item bg-secondary-subtle d-flex justify-content-between align-items-center p-3 border-bottom">
                        <div>
                          <span className="fw-semibold text-dark">Admission Test Admit Card</span>
                          <br />
                          <small className="text-muted">For DCBL Entrance Examination</small>
                        </div>
                        <button
                          className="btn btn-sm btn-outline-primary fw-bold rounded-0"
                          onClick={() => window.open(`/candidate/documents/dat-admit-card?arn=${activeArn}`, "_blank")}
                        >
                          <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                        </button>
                      </div>
                      <div className="list-group-item bg-secondary-subtle d-flex justify-content-between align-items-center p-3">
                        <div>
                          <span className="fw-semibold text-dark">DCBL Admission Slip</span>
                          <br />
                          <small className="text-muted">Required during document submission</small>
                        </div>
                        <button
                          className="btn btn-sm btn-outline-primary fw-bold rounded-0"
                          onClick={() => window.open(`/candidate/documents/admission-slip?crn=${activeCrn}`, "_blank")}
                        >
                          <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 2. Semester Examinations */}
                  <div className="col-12">
                    <h6 className="fw-bold text-dark bg-light p-2 border-start border-warning border-4 mb-3">
                      2. Semester Examinations (11 chances)
                    </h6>
                    <div className="list-group list-group-flush border rounded-0">
                      <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3 border-bottom">
                        <div>
                          <span className="fw-semibold text-dark">Semester Exam Fee Receipt</span>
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
                            onClick={() =>
                              window.open(
                                `/candidate/documents/sem-exam-fee-receipt?exam=${selectedExamApp}&crn=${activeCrn}`,
                                "_blank"
                              )
                            }
                          >
                            <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                          </button>
                        </div>
                      </div>

                      <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3 border-bottom">
                        <div>
                          <span className="fw-semibold text-dark">Admit Cards</span>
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
                            onClick={() =>
                              window.open(
                                `/candidate/documents/sem-admit-card?exam=${selectedExamAdmit}&crn=${activeCrn}`,
                                "_blank"
                              )
                            }
                          >
                            <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                          </button>
                        </div>
                      </div>

                      <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3 border-bottom">
                        <div>
                          <span className="fw-semibold text-dark">Mark sheets</span>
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
                            onClick={() =>
                              window.open(
                                `/candidate/documents/sem-mark-sheets?exam=${selectedExamMark}&crn=${activeCrn}`,
                                "_blank"
                              )
                            }
                          >
                            <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                          </button>
                        </div>
                      </div>

                      <div className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 gap-3">
                        <div>
                          <span className="fw-semibold text-dark">Re-checked mark sheets</span>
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
                            onClick={() =>
                              window.open(
                                `/candidate/documents/sem-recheck-pms?exam=${selectedExamRecheckPMS}&crn=${activeCrn}`,
                                "_blank"
                              )
                            }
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
                      <div className="list-group-item bg-primary-subtle d-flex justify-content-between align-items-center p-3 border-bottom">
                        <div>
                          <span className="fw-semibold text-dark">MSPC Application Form</span>
                          <br />
                          <small className="text-muted">Mark Sheet Cum Provisional Certificate</small>
                        </div>
                        <button
                          className="btn btn-sm btn-outline-success fw-bold rounded-0"
                          onClick={() => window.open(`/candidate/documents/mspc-application-form?crn=${activeCrn}`, "_blank")}
                        >
                          <FontAwesomeIcon icon={faDownload} className="me-1" /> View &amp; Print
                        </button>
                      </div>
                      <div className="list-group-item bg-primary-subtle d-flex justify-content-between align-items-center p-3">
                        <div>
                          <span className="fw-semibold text-dark">Diploma Application Form</span>
                          <br />
                          <small className="text-muted">Original Diploma Certificate</small>
                        </div>
                        <button
                          className="btn btn-sm btn-outline-success fw-bold rounded-0"
                          onClick={() => window.open(`/candidate/documents/diploma-application-form?crn=${activeCrn}`, "_blank")}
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
                      <div className="list-group-item bg-secondary text-white d-flex justify-content-between align-items-center p-3">
                        <div>
                          <span className="fw-bold text-white">Candidate User Manual</span>
                          <br />
                          <small className="text-white-50">PDF Guide for Portal Usage</small>
                        </div>
                        <button
                          type="button"
                          onClick={() => showToast("Manual will be available soon", "success")}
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
          </main>
        </div>
      </div>

      {/* FOOTER */}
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

// Default Export wrapped in Suspense Boundary for useSearchParams compliance
export default function CandidateDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading Candidate Dashboard...</span>
            </div>
            <p className="mt-2 text-muted fw-semibold">Loading Candidate Dashboard...</p>
          </div>
        </div>
      }
    >
      <CandidateDashboardContent />
    </Suspense>
  );
}