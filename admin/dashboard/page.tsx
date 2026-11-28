

/**	src/app/admin/dashboard/page.tsx*/"use client";


"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartBar, faClipboardList, faGear, faUpload, faFolderOpen, faChartLine,
  faSignOutAlt, faClock, faDownload, faShieldHalved,
  faCalendarAlt, faFileContract, faMapMarkerAlt, faBars, faSync, faFileCsv,
  faRupeeSign, faPhone, faSearch, faTable, faPrint, faGraduationCap, faUserTag,
  faTimes, faListCheck, faCheckCircle, faBan, faTrash, faExclamationTriangle,
  faHeadset, faAward, faCircleCheck, faSave, faEdit, faEye, faExternalLinkAlt
} from "@fortawesome/free-solid-svg-icons";
import { formatUniversalDate } from "@/lib/date-utils";
import AdminRescrutinyPanel from "./AdminRescrutinyPanel";
import AdmissionUpload from "@/components/admin/AdmissionUpload";

interface Registration { 
  id: number; 
  registrationNumber: string; 
  fullName: string; 
  dateOfBirth: string; 
  gender: string; 
  motherName?: string; 
  fatherName?: string; 
  mobile: string; 
  emailId: string; 
  examCentre?: string; 
  homeDistrict?: string;
  homeState?: string;
  paymentAmount?: number; 
  utrNumber?: string; 
  paymentDate?: string; 
  status: string; 
  submittedAt: string; 
}

interface Upload { 
  id: number; 
  uploadType: string; 
  title: string; 
  filePath: string; 
  registrationNumber: string | null; 
  createdAt: string; 
}

interface SemExamApplication { 
  id: string; 
  formNo: string; 
  regNo: string; 
  classRollNumber: string; 
  fullName: string; 
  dateOfBirth: string; 
  motherName: string; 
  fatherName: string; 
  mobile: string; 
  email: string; 
  examCentre: string; 
  examVenue: string; 
  examCentreRegular?: string; 
  examVenueRegular?: string; 
  examCentreArrears?: string; 
  examCentreArrearsSem1?: string; 
  examCentreArrearsSem2?: string; 
  examType: string; 
  regularSemester: string | null; 
  regularPapers: string[]; 
  arrearsPapers: string[]; 
  regularRoll?: string; 
  arrearsRoll?: string; 
  semExamNumber?: string; 
  rollMeta?: { regularSemesterUsed: "1" | "2"; arrearsSemesterUsed: "1" | "2"; }; 
  feeRegular: number; 
  feeArrears: number; 
  totalFee: number; 
  paymentUtr: string; 
  paymentDate: string; 
  status: string; 
  submissionDate: string; 
}

interface SemExamSettings {
  semExamName: string; semexamNameR: string; semexamMonthR: string; semexamYearR: string; semexamDateR: string; semexamfeeRegular: number; venue_silchar_R: string; venue_sribhumi_R: string; venue_hailakandi_R: string;
  semexamNameA1: string; semexamMonthA1: string; semexamYearA1: string; semexamDateA1: string; semexamfeeARREARS1: number; venue_silchar_A1: string; venue_sribhumi_A1: string; venue_hailakandi_A1: string;
  semexamNameA2: string; semexamMonthA2: string; semexamYearA2: string; semexamDateA2: string; semexamfeeARREARS2: number; venue_silchar_A2: string; venue_sribhumi_A2: string; venue_hailakandi_A2: string;
  rollRegularFrom: string; rollRegularTo: string; rollArrearsFrom: string; rollArrearsTo: string; semformStart: string; semformEnd: string; semackNote: string; semDeclaration: string; formSerialLast: number;
}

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
}

interface CertificateEligibility {
  id: number;
  classRollNumber: string;
  fullName: string;
  certificateType: "MSPC" | "DIPLOMA";
  yearOfPassing: string;
  grade: string;
  uploadedBy: string;
  uploadedAt: string;
}

const DEFAULT_SEM: SemExamSettings = {
  semExamName: "First Semester Examinations", semexamNameR: "Regular Examination", semexamMonthR: "08", semexamYearR: "2027", semexamDateR: "", semexamfeeRegular: 500, venue_silchar_R: "Banga Bhawan, Silchar", venue_sribhumi_R: "District Library Auditorium", venue_hailakandi_R: "Women's College",
  semexamNameA1: "First Semester ARREARS Examination", semexamMonthA1: "08", semexamYearA1: "2027", semexamDateA1: "", semexamfeeARREARS1: 200, venue_silchar_A1: "Banga Bhawan, Silchar", venue_sribhumi_A1: "District Library Auditorium", venue_hailakandi_A1: "Women's College",
  semexamNameA2: "Second Semester ARREARS Examination", semexamMonthA2: "08", semexamYearA2: "2027", semexamDateA2: "", semexamfeeARREARS2: 200, venue_silchar_A2: "Banga Bhawan, Silchar", venue_sribhumi_A2: "District Library Auditorium", venue_hailakandi_A2: "Women's College",
  rollRegularFrom: "", rollRegularTo: "", rollArrearsFrom: "", rollArrearsTo: "", semformStart: "", semformEnd: "", semackNote: "", semDeclaration: "", formSerialLast: 0,
};

const formatToWordDate = (dateStr: string | undefined | null): string => formatUniversalDate(dateStr) || "";
const escapeCSV = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);
  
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

  // Session Modal State
  const [logoutTimer, setLogoutTimer] = useState(3600);
  const [showSessionModal, setShowSessionModal] = useState(false);

  const [semApplications, setSemApplications] = useState<SemExamApplication[]>([]);
  const [admittedCount, setAdmittedCount] = useState(0);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvLoading, setCsvLoading] = useState(false);

  const [datCsvFile, setDatCsvFile] = useState<File | null>(null);
  const [datLoading, setDatLoading] = useState(false);
  const [datStats, setDatStats] = useState({ total: 0, selected: 0 });

  const [certApplications, setCertApplications] = useState<CertificateApplication[]>([]);
  const [certFilterType, setCertFilterType] = useState<"ALL" | "MSPC" | "DIPLOMA">("ALL");
  const [certFilterStatus, setCertFilterStatus] = useState<string>("ALL");
  const [rejectionAppNo, setRejectionAppNo] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>("");

  const [eligibilityList, setEligibilityList] = useState<CertificateEligibility[]>([]);
  const [eligibilityStats, setEligibilityStats] = useState({ total: 0, mspc: 0, diploma: 0 });
  const [eligibilityFilter, setEligibilityFilter] = useState<"ALL" | "MSPC" | "DIPLOMA">("ALL");
  const [eligCsvFile, setEligCsvFile] = useState<File | null>(null);
  const [eligCsvLoading, setEligCsvLoading] = useState(false);
  const [eligSearchQuery, setEligSearchQuery] = useState("");

  // Issued Register Upload States
  const [issuedCsvFile, setIssuedCsvFile] = useState<File | null>(null);
  const [issuedCsvLoading, setIssuedCsvLoading] = useState(false);

  const [admissionYear, setAdmissionYear] = useState("2026");
  const [examName, setExamName] = useState("DCBL Admission Test");
  const [examDate, setExamDate] = useState("");
  const [examTime, setExamTime] = useState("");
  const [venueSilchar, setVenueSilchar] = useState("");
  const [venueSribhumi, setVenueSribhumi] = useState("");
  const [venueHailakandi, setVenueHailakandi] = useState("");
  const [candidateDeclaration, setCandidateDeclaration] = useState("");
  const [ackNote, setAckNote] = useState("");

  const [sem, setSem] = useState<SemExamSettings>(DEFAULT_SEM);
  const [uploadType, setUploadType] = useState("notice");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadRegNum, setUploadRegNum] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const [marksFile, setMarksFile] = useState<File | null>(null);
  const [marksLoading, setMarksLoading] = useState(false);
  const [examResults, setExamResults] = useState<any[]>([]);
  const [resultPassCount, setResultPassCount] = useState(0);
  const [resultFailCount, setResultFailCount] = useState(0);
  const [rollForMarksheet, setRollForMarksheet] = useState("");

  const [contactQuery, setContactQuery] = useState("");
  const [contactResults, setContactResults] = useState<any[]>([]);
  const [contactSelected, setContactSelected] = useState<any>(null);
  const [contactNewName, setContactNewName] = useState("");
  const [contactNewMobile, setContactNewMobile] = useState("");
  const [contactNewEmail, setContactNewEmail] = useState("");
  const [contactSearching, setContactSearching] = useState(false);
  const [contactSaving, setContactSaving] = useState(false);
  const [contactMsg, setContactMsg] = useState("");
  const [hasSearchedContact, setHasSearchedContact] = useState(false);

  const showToast = (msg: string, type: string) => { 
    setToast({ msg, type }); 
    setTimeout(() => setToast(null), 4000); 
  };
  
  const logout = useCallback(() => { 
    localStorage.removeItem("dcbl_admin_token"); 
    localStorage.removeItem("dcbl_admin_user"); 
    localStorage.removeItem("dcbl_admin_login_time"); 
    router.push("/admin/login"); 
  }, [router]);
  
  const extendSession = () => {
    localStorage.setItem("dcbl_admin_login_time", Date.now().toString());
    setLogoutTimer(3600);
    setShowSessionModal(false);
    showToast("Session extended by 1 hour", "success");
  };

  const getToken = () => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("dcbl_admin_token") || "";
    }
    return "";
  };

  const fetchDatResults = useCallback(async () => {
    try {
      const token = getToken();
      if (!token) return;
      const res = await fetch("/api/admin/upload-dat-results", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setDatStats({ total: data.count || 0, selected: data.selectedCount || 0 });
      }
    } catch {}
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const token = getToken();
      if (!token) { logout(); return; }

      const fetchOptions = { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" as const };
      
      const settingsRes = await fetch("/api/admin/settings", fetchOptions);
      if (settingsRes.status === 401) { logout(); return; }

      const [regsRes, uploadsRes, semRes, admittedRes, semAppsRes, resultsRes, certsRes, eligRes] = await Promise.all([
        fetch("/api/admin/registrations", fetchOptions),
        fetch("/api/admin/uploads", fetchOptions),
        fetch("/api/admin/sem-exam-settings", fetchOptions),
        fetch("/api/admin/admitted-students", fetchOptions),
        fetch("/api/admin/exam-applications", fetchOptions),
        fetch("/api/admin/upload-marks", fetchOptions),
        fetch("/api/admin/certificate-receipt", fetchOptions),
        fetch("/api/admin/certificate-eligibility", fetchOptions)
      ]);
      const regsData = await regsRes.json().catch(() => ({}));
      const uploadsData = await uploadsRes.json().catch(() => ({}));
      const settingsData = await settingsRes.json().catch(() => ({}));
      const semData = await semRes.json().catch(() => ({}));
      const admData = await admittedRes.json().catch(() => ({}));
      const semAppsData = await semAppsRes.json().catch(() => ({}));
      const resultsData = await resultsRes.json().catch(() => ({}));
      const certsData = await certsRes.json().catch(() => ({}));
      const eligData = await eligRes.json().catch(() => ({}));

      if (regsData?.registrations) setRegistrations(regsData.registrations);
      if (uploadsData?.uploads) setUploads(uploadsData.uploads);
      if (semData?.settings) setSem((p) => ({ ...p, ...semData.settings }));
      if (typeof admData?.count === "number") setAdmittedCount(admData.count);
      if (semAppsData?.applications) setSemApplications(semAppsData.applications);
      if (certsData?.applications) setCertApplications(certsData.applications);
      if (eligData?.eligibility) setEligibilityList(eligData.eligibility);
      if (eligData?.stats) setEligibilityStats(eligData.stats);
      if (resultsData?.results) { 
        setExamResults(resultsData.results); 
        setResultPassCount(resultsData.passCount || 0); 
        setResultFailCount(resultsData.failCount || 0); 
      }

      const s = settingsData?.settings || {};
      setAdmissionYear(s.admission_year || "2026"); 
      setExamName(s.exam_name || "DCBL Admission Test"); 
      setExamDate(s.exam_date || ""); 
      setExamTime(s.exam_time || ""); 
      setVenueSilchar(s.venue_silchar || ""); 
      setVenueSribhumi(s.venue_sribhumi || ""); 
      setVenueHailakandi(s.venue_hailakandi || ""); 
      setCandidateDeclaration(s.candidate_declaration || ""); 
      setAckNote(s.acknowledgement_note || "");
      fetchDatResults();
    } catch {}
  }, [fetchDatResults, logout]);

  useEffect(() => {
    const token = getToken();
    if (!token) { router.push("/admin/login"); return; }
    if (!localStorage.getItem("dcbl_admin_login_time")) localStorage.setItem("dcbl_admin_login_time", Date.now().toString());
    fetchData();
    const interval = setInterval(() => {
      const t = localStorage.getItem("dcbl_admin_login_time");
      if (t) {
        const remaining = Math.max(0, 3600 - Math.floor((Date.now() - parseInt(t, 10)) / 1000));
        setLogoutTimer(remaining);
        
        if (remaining <= 300 && remaining > 0) setShowSessionModal(true);
        if (remaining <= 0) logout();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [router, logout, fetchData]);

  const saveSetting = async (key: string, value: string) => {
    const token = getToken();
    if (!token) { logout(); return; }
    try {
      const res = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ key, value }) });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success) showToast("Setting saved successfully", "success"); 
      else showToast(data.error || "Failed to save setting", "error");
    } catch { showToast("Failed to save setting", "error"); }
  };

  const saveSem = async (key: string, value: string | number) => {
    const token = getToken();
    if (!token) { logout(); return; }
    try {
      const res = await fetch("/api/admin/sem-exam-settings", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ key, value }) });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success && data.settings) { 
        setSem((prev) => ({ ...prev, ...data.settings })); 
        showToast("Semester setting saved", "success"); 
      } else showToast(data.error || "Save failed", "error");
    } catch { showToast("Failed to save semester setting", "error"); }
  };

  const uploadCSV = async () => {
    if (!csvFile) { showToast("Select a CSV file first", "error"); return; }
    const token = getToken();
    if (!token) { logout(); return; }
    setCsvLoading(true);
    try {
      const fd = new FormData(); fd.append("file", csvFile);
      const res = await fetch("/api/admin/admitted-students", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success) { 
        showToast(data.message || "CSV imported successfully", "success"); 
        setAdmittedCount(data.totalInDatabase ?? admittedCount); 
        fetchData(); 
        setCsvFile(null); 
      } else showToast(data.error || "Import failed", "error");
    } catch { showToast("Network error during CSV upload", "error"); }
    setCsvLoading(false);
  };

  const uploadDatCSV = async () => {
    if (!datCsvFile) { showToast("Select a DAT Result CSV file first", "error"); return; }
    const token = getToken();
    if (!token) { logout(); return; }
    setDatLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", datCsvFile);
      fd.append("yearOfExam", admissionYear);
      const res = await fetch("/api/admin/upload-dat-results", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success) {
        showToast(data.message || "DAT Results published!", "success");
        setDatCsvFile(null);
        fetchDatResults();
      } else {
        showToast(data.error || "Upload failed", "error");
      }
    } catch { showToast("Network error uploading DAT CSV", "error"); }
    setDatLoading(false);
  };

  const handleUpload = async () => {
    if (!uploadTitle) { showToast("Title is required", "error"); return; }
    const token = getToken();
    if (!token) { logout(); return; }
    try {
      const simulatedPath = uploadFile ? `/uploads/${uploadType}/${Date.now()}_${uploadFile.name}` : `/uploads/${uploadType}/${Date.now()}.pdf`;
      const res = await fetch("/api/admin/uploads", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ uploadType, title: uploadTitle, filePath: simulatedPath, registrationNumber: uploadRegNum || null }) });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success) { 
        showToast("Upload recorded successfully", "success"); 
        setUploadTitle(""); 
        setUploadRegNum(""); 
        setUploadFile(null); 
        fetchData(); 
      } else showToast(data.error || "Upload failed", "error");
    } catch { showToast("Upload failed", "error"); }
  };

  const uploadMarksCSV = async () => {
    if (!marksFile) { showToast("Select a Mark Foils CSV file first", "error"); return; }
    const token = getToken();
    if (!token) { logout(); return; }
    setMarksLoading(true);
    try {
      const fd = new FormData(); fd.append("file", marksFile);
      const res = await fetch("/api/admin/upload-marks", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success) { 
        showToast(data.message || "Marks tabulated successfully!", "success"); 
        fetchData(); 
        setMarksFile(null); 
      } else showToast(data.error || "Tabulation failed", "error");
    } catch { showToast("Network error during marks upload", "error"); }
    setMarksLoading(false);
  };

  const handleContactSearch = async () => {
    if (!contactQuery.trim()) return;
    const token = getToken();
    if (!token) { logout(); return; }
    setContactSearching(true); setContactMsg(""); setContactResults([]); setContactSelected(null); setHasSearchedContact(true);
    try {
      const res = await fetch(`/api/admin/update-student-contact?q=${encodeURIComponent(contactQuery.trim())}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success) { 
        const list = data.results || []; 
        setContactResults(list); 
        if (list.length === 0) setContactMsg("No student records found matching your query."); 
      } else setContactMsg(data.error || "Search failed");
    } catch { setContactMsg("Network error during search"); }
    setContactSearching(false);
  };

  const handleContactSave = async () => {
    if (!contactSelected) return;
    const token = getToken();
    if (!token) { logout(); return; }
    setContactSaving(true); setContactMsg("");
    try {
      const res = await fetch("/api/admin/update-student-contact", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ classRollNumber: contactSelected.classRollNumber, regNo: contactSelected.regNo, oldName: contactNewName, oldMobile: contactNewMobile, oldEmail: contactNewEmail, newName: contactNewName, newMobile: contactNewMobile, newEmail: contactNewEmail }) });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success) { 
        setContactMsg(`Success: ${data.message}`); 
        showToast("Student details updated successfully!", "success"); 
        fetchData(); 
      } else { 
        setContactMsg(`Error: ${data.error}`); 
        showToast(data.error || "Update failed", "error"); 
      }
    } catch { setContactMsg("Network error"); showToast("Network error", "error"); }
    setContactSaving(false);
  };

  const handleCertificateStatus = async (appNo: string, status: "APPROVED" | "REJECTED" | "ISSUED", reason?: string) => {
    const token = getToken();
    if (!token) { logout(); return; }
    try {
      const res = await fetch("/api/admin/certificate-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ applicationNo: appNo, status, rejectionReason: reason })
      });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success) {
        showToast("Certificate status updated successfully.", "success");
        fetchData();
        setRejectionAppNo(null);
        setRejectionReason("");
      } else {
        showToast(data.error || "Update failed", "error");
      }
    } catch { showToast("Status update failed", "error"); }
  };

  const uploadEligibilityCSV = async () => {
    if (!eligCsvFile) { showToast("Select an eligibility CSV file.", "error"); return; }
    const token = getToken();
    if (!token) { logout(); return; }
    setEligCsvLoading(true);
    try {
      const fd = new FormData(); fd.append("file", eligCsvFile);
      const res = await fetch("/api/admin/certificate-eligibility", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success) { 
        showToast(data.message || "CSV Uploaded", "success"); 
        setEligCsvFile(null); 
        fetchData(); 
      } else showToast(data.error || "Import failed", "error");
    } catch { showToast("Import failure", "error"); }
    setEligCsvLoading(false);
  };

  const uploadIssuedCSV = async () => {
    if (!issuedCsvFile) { showToast("Select an issued certificates CSV file.", "error"); return; }
    const token = getToken();
    if (!token) { logout(); return; }
    setIssuedCsvLoading(true);
    try {
      const fd = new FormData(); fd.append("file", issuedCsvFile);
      const res = await fetch("/api/admin/certificate-issued-register", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success) { 
        showToast(data.message || "Issued Register CSV Uploaded successfully", "success"); 
        setIssuedCsvFile(null); 
        fetchData(); 
      } else showToast(data.error || "Import failed", "error");
    } catch { showToast("Import failure", "error"); }
    setIssuedCsvLoading(false);
  };

  const deleteEligibilityRecord = async (id: number) => {
    if (!confirm("Are you sure you want to delete this eligibility record?")) return;
    const token = getToken();
    if (!token) { logout(); return; }
    try {
      const res = await fetch(`/api/admin/certificate-eligibility?id=${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401) { showToast("Unauthorized action (401).", "error"); return; }
      const data = await res.json();
      if (data.success) { showToast("Record deleted", "success"); fetchData(); } 
      else showToast(data.error || "Delete failed", "error");
    } catch { showToast("Network error", "error"); }
  };

  const exportEligibilityCSV = () => {
    try {
      const headers = ["Sl No", "Class Roll Number", "Full Name", "Certificate Type", "Year of Passing", "Grade", "Uploaded By", "Uploaded At"];
      const rows = eligibilityList.map((e, i) => [i + 1, e.classRollNumber, e.fullName, e.certificateType, e.yearOfPassing, e.grade, e.uploadedBy, formatToWordDate(e.uploadedAt)].map(escapeCSV).join(","));
      const csv = "\uFEFF" + [headers.map(v => escapeCSV(v)).join(","), ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "csv_CERTIFICATE_ELIGIBILITY.csv"; a.click(); URL.revokeObjectURL(url);
    } catch { showToast("Export failed", "error"); }
  };

  const exportRegistrationsCSV = () => {
    try {
      const headers = ["Sl. No.", "Registration Number", "Full Name", "Gender", "Date of Birth", "Mother's Name", "Father's Name", "Exam Centre", "Home District", "Home State", "UTR Number", "Payment Date (dd/mmmm/yyyy)", "Submitted on (dd/mmmm/yyyy)"];
      const rows = registrations.map((r, i) => [i + 1, r.registrationNumber, r.fullName, r.gender || "", formatToWordDate(r.dateOfBirth), r.motherName || "", r.fatherName || "", r.examCentre || "", r.homeDistrict || "", r.homeState || "", r.utrNumber || "", formatToWordDate(r.paymentDate), formatToWordDate(r.submittedAt)].map((v) => escapeCSV(v)).join(","));
      const csv = "\uFEFF" + [headers.map(v => escapeCSV(v)).join(","), ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "csv_REGISTRATIONS.csv"; a.click(); URL.revokeObjectURL(url);
      showToast(`Registrations CSV exported (${registrations.length} records)`, "success");
    } catch { showToast("Export failed", "error"); }
  };

  const generateConfidentialExport = (targetCategory: "REGULAR" | "ARREARS") => {
    try {
      const headers = ["Sl. No.", "Examination Category", "Name", "Roll", "Number", "Paper-I", "Paper-II", "Exam Centre", "Paper-III", "Paper-IV", "Exam Centre"];

      let countP1 = 0; let countP2 = 0; let countP3 = 0; let countP4 = 0;
      const centreCounts: Record<string, { P1: number; P2: number; P3: number; P4: number }> = { "SILCHAR": { P1: 0, P2: 0, P3: 0, P4: 0 }, "SRIBHUMI": { P1: 0, P2: 0, P3: 0, P4: 0 }, "HAILAKANDI": { P1: 0, P2: 0, P3: 0, P4: 0 } };
      const rows: string[] = []; let slNo = 1;
      const filteredApps = semApplications.filter((a) => a.examType === targetCategory || a.examType === "BOTH");

      for (const a of filteredApps) {
        let isP1 = "X"; let isP2 = "X"; let isP3 = "X"; let isP4 = "X";
        let targetRoll = ""; let centreSem1 = "X"; let centreSem2 = "X";

        if (targetCategory === "REGULAR" && (a.examType === "REGULAR" || a.examType === "BOTH")) {
          targetRoll = a.regularRoll || "Not Assigned";
          if (a.regularSemester === "FIRST" || a.regularSemester === "1") {
            isP1 = "I"; isP2 = "II"; centreSem1 = a.examCentreRegular || a.examCentre || "SILCHAR";
            if (centreCounts[centreSem1]) { centreCounts[centreSem1].P1++; centreCounts[centreSem1].P2++; }
            countP1++; countP2++;
          } else {
            isP3 = "III"; isP4 = "IV"; centreSem2 = a.examCentreRegular || a.examCentre || "SILCHAR";
            if (centreCounts[centreSem2]) { centreCounts[centreSem2].P3++; centreCounts[centreSem2].P4++; }
            countP3++; countP4++;
          }
        }
        else if (targetCategory === "ARREARS" && (a.examType === "ARREARS" || a.examType === "BOTH")) {
          targetRoll = a.arrearsRoll || "Not Assigned";
          if (a.arrearsPapers.includes("Paper-I")) { isP1 = "I"; countP1++; }
          if (a.arrearsPapers.includes("Paper-II")) { isP2 = "II"; countP2++; }
          if (a.arrearsPapers.includes("Paper-III")) { isP3 = "III"; countP3++; }
          if (a.arrearsPapers.includes("Paper-IV")) { isP4 = "IV"; countP4++; }
          if (isP1 !== "X" || isP2 !== "X") { 
            centreSem1 = a.examCentreArrearsSem1 || a.examCentreArrears || a.examCentre || "SILCHAR"; 
            if (centreCounts[centreSem1]) { if (isP1 !== "X") centreCounts[centreSem1].P1++; if (isP2 !== "X") centreCounts[centreSem1].P2++; } 
          }
          if (isP3 !== "X" || isP4 !== "X") { 
            centreSem2 = a.examCentreArrearsSem2 || a.examCentreArrears || a.examCentre || "SILCHAR"; 
            if (centreCounts[centreSem2]) { if (isP3 !== "X") centreCounts[centreSem2].P3++; if (isP4 !== "X") centreCounts[centreSem2].P4++; } 
          }
        } else { continue; }

        rows.push([slNo++, a.examType, a.fullName, targetRoll, a.semExamNumber || a.classRollNumber, isP1, isP2, centreSem1, isP3, isP4, centreSem2].map(v => escapeCSV(v)).join(","));
      }

      rows.push(""); rows.push("");
      const grandTotalRow = ["", "GRAND TOTAL", "", "", "", countP1, countP2, "", countP3, countP4, ""];
      rows.push(grandTotalRow.map(v => escapeCSV(v)).join(","));
      rows.push(""); rows.push("");
      rows.push(["CENTRE-WISE CONFIDENTIAL PAPER REQUIREMENTS"].map(v => escapeCSV(v)).join(","));
      rows.push(["Exam Centre", "Paper-I (Req)", "Paper-II (Req)", "Paper-III (Req)", "Paper-IV (Req)"].map(v => escapeCSV(v)).join(","));
      for (const centre of ["SILCHAR", "SRIBHUMI", "HAILAKANDI"]) { 
        rows.push([centre, centreCounts[centre].P1, centreCounts[centre].P2, centreCounts[centre].P3, centreCounts[centre].P4].map(v => escapeCSV(v)).join(",")); 
      }

      const csv = "\uFEFF" + [headers.map(v => escapeCSV(v)).join(","), ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob); 
      const a = document.createElement("a"); 
      a.href = url; 
      a.download = `csv_${targetCategory}_CONFIDENTIAL.csv`; 
      a.click(); 
      URL.revokeObjectURL(url);
      showToast(`${targetCategory} Exam CSV exported (${slNo - 1} records)`, "success");
    } catch { showToast("Export failed", "error"); }
  };

  const exportSemFeeCSV = () => {
    try {
      const headers = ["Sl No", "Class Roll Number", "Form Number", "Full Name", "Amount of Fee (INR)", "UTR", "Date of Payment"];
      const rows = semApplications.map((a, i) => [i + 1, a.classRollNumber, a.formNo, a.fullName, a.totalFee, a.paymentUtr, formatToWordDate(a.paymentDate)].map((v) => escapeCSV(v)).join(","));
      const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "csv_FEE.csv"; a.click(); URL.revokeObjectURL(url);
      showToast(`Fee Ledger CSV exported (${rows.length} records)`, "success");
    } catch { showToast("Export failed", "error"); }
  };

  const exportResultsCSV = () => {
    try {
      const headers = ["Sl No", "Class Roll Number", "Registration No", "Full Name", "Paper-I", "Paper-II", "Paper-III", "Paper-IV", "Total", "Percentage", "Grade", "Result"];
      const rows = examResults.map((r, i) => [i + 1, r.classRollNumber, r.regNo, r.fullName, r.paper1, r.paper2, r.paper3, r.paper4, r.total, r.percentage, r.grade, r.status].map((v) => escapeCSV(v)).join(","));
      const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "csv_RESULTS.csv"; a.click(); URL.revokeObjectURL(url);
      showToast(`Results CSV exported (${rows.length} records)`, "success");
    } catch { showToast("Export failed", "error"); }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  // Categorized Sidebar Navigation Structure
  const menuCategories = [
    {
      category: "OVERVIEW & DISPATCH",
      items: [
        { id: "dashboard", label: "Admin Dashboard", icon: faChartBar },
        { id: "print_hub", label: "Print Hub (All 11 Chances)", icon: faPrint, href: "/admin/print-hub", badge: "Live" },
        { id: "file_manager", label: "File Manager (CSV)", icon: faFolderOpen, href: "/admin/file-manager" },
      ]
    },
    {
      category: "ADMISSION DESK",
      items: [
        { id: "applications", label: "Admission Applicants", icon: faClipboardList },
        { id: "settings", label: "Admission & DAT Settings", icon: faGear },
      ]
    },
    {
      category: "SEMESTER EXAMINATIONS",
      items: [
        { id: "sem_applications", label: "Semester Exam Apps", icon: faFileContract },
        { id: "sem_exam", label: "Semester Exam Settings", icon: faCalendarAlt },
        { id: "upload_marks", label: "Upload Mark Foils", icon: faTable },
        { id: "results", label: "Results & Mark Sheets", icon: faGraduationCap },
        { id: "rescrutiny", label: "Re-scrutiny Desk", icon: faSync },
      ]
    },
    {
      category: "CERTIFICATES & RECORDS",
      items: [
        { id: "cert_eligibility", label: "Certificate Eligibility", icon: faListCheck, badgeCount: eligibilityStats.total },
        { id: "cert_applications", label: "Certificate Apps", icon: faAward, badgeCount: certApplications.filter(a => a.status === "SUBMITTED").length },
        { id: "contact_update", label: "Update Contact Details", icon: faUserTag },
        { id: "uploads", label: "Upload Notices & Files", icon: faUpload },
        { id: "manage_uploads", label: "Manage Uploads", icon: faFolderOpen },
        { id: "reports", label: "Reports & CSV Export", icon: faChartLine },
      ]
    }
  ];

  const totalRegistrations = registrations.length;
  const semTotalCount = semApplications.length;
  const totalSemFees = semApplications.reduce((sum, a) => sum + (a.totalFee || 0), 0);
  const totalRegFees = registrations.reduce((sum, r) => sum + (r.paymentAmount || 500), 0);
  const totalRegularApps = semApplications.filter((a) => a.examType === "REGULAR" || a.examType === "BOTH").length;
  const totalArrearsApps = semApplications.filter((a) => a.examType === "ARREARS" || a.examType === "BOTH").length;

  const handleNavClick = (item: { id: string; href?: string }) => {
    if (item.href) {
      router.push(item.href);
      return;
    }
    setActiveTab(item.id);
    setMobileMenuOpen(false);
  };
  
  const SidebarContent = () => (
    <div className="d-flex flex-column justify-content-between bg-dark text-white-50 h-100 overflow-auto">
      <div>
        <div className="d-flex align-items-center justify-content-between border-bottom border-secondary p-3 bg-black bg-opacity-25">
          <div className="fs-5 fw-bold text-white tracking-wide">
            <span className="text-primary me-2"><FontAwesomeIcon icon={faShieldHalved} /></span>
            DCBL ADMIN
          </div>
          <button type="button" onClick={() => setMobileMenuOpen(false)} className="btn btn-sm btn-outline-secondary d-lg-none">
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <nav className="p-2 mt-1 d-flex flex-column gap-3">
          {menuCategories.map((group) => (
            <div key={group.category}>
              <div className="text-uppercase small fw-bold px-3 py-1 text-white-50" style={{ fontSize: "10px", letterSpacing: "0.5px" }}>
                {group.category}
              </div>
              <div className="d-flex flex-column gap-1 mt-1">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className={`btn btn-sm text-start d-flex align-items-center gap-2 rounded-3 px-3 py-2 ${
                      activeTab === item.id 
                        ? "btn-primary text-white fw-bold shadow-sm" 
                        : "btn-outline-dark text-white-50 border-0 hover-light"
                    }`}
                  >
                    <FontAwesomeIcon icon={item.icon} style={{ fontSize: 13, width: "16px" }} />
                    <span className="small flex-grow-1">{item.label}</span>
                    {item.badge && <span className="badge bg-danger rounded-pill" style={{ fontSize: "9px" }}>{item.badge}</span>}
                    {item.badgeCount !== undefined && item.badgeCount > 0 && (
                      <span className="badge bg-warning text-dark rounded-pill font-monospace" style={{ fontSize: "10px" }}>
                        {item.badgeCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-top border-secondary p-3 bg-black bg-opacity-25">
        <button type="button" onClick={logout} className="btn btn-sm btn-outline-danger w-100 fw-bold">
          <FontAwesomeIcon icon={faSignOutAlt} className="me-1" /> Logout
        </button>
      </div>
    </div>
  );

  const filteredEligibility = eligibilityList.filter((e) => {
    const typeMatch = eligibilityFilter === "ALL" || e.certificateType === eligibilityFilter;
    const searchMatch = !eligSearchQuery.trim() ||
      e.classRollNumber.includes(eligSearchQuery.trim()) ||
      e.fullName.toLowerCase().includes(eligSearchQuery.trim().toLowerCase());
    return typeMatch && searchMatch;
  });

  const filteredCerts = certApplications.filter((app) => {
    const typeMatch = certFilterType === "ALL" || app.certificateType === certFilterType;
    const statusMatch = certFilterStatus === "ALL" || app.status === certFilterStatus;
    return typeMatch && statusMatch;
  });

  return (
    <div className="d-flex flex-column min-vh-100 bg-black text-light font-sans-serif">
      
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





      {/* 2. HEADER */}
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

      {/* Main Split Interface Area */}
      <div className="d-flex flex-grow-1 overflow-hidden">
        
        {/* Toast Notification */}
        {toast && (
          <div className={`position-fixed top-0 end-0 m-3 px-4 py-2 rounded-3 shadow text-white fw-semibold small ${toast.type === "error" ? "bg-danger" : "bg-success"}`} style={{ zIndex: 9999 }}>
            {toast.msg}
          </div>
        )}

        {/* Session Expiry Warning Modal */}
        {showSessionModal && (
          <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center px-3" style={{ backgroundColor: "rgba(0,0,0,0.8)", zIndex: 10000 }}>
            <div className="card bg-dark border border-warning text-white rounded-4 p-4 shadow-lg" style={{ maxWidth: "420px" }}>
              <div className="text-center mb-3">
                <FontAwesomeIcon icon={faExclamationTriangle} className="text-warning fs-1 mb-2" />
                <h5 className="fw-bold">Session About to Expire</h5>
                <p className="text-secondary small">Your admin session will expire in <strong className="text-warning font-monospace fs-6">{formatTime(logoutTimer)}</strong> due to inactivity.</p>
              </div>
              <div className="d-flex gap-2">
                <button type="button" onClick={logout} className="btn btn-outline-secondary btn-sm flex-grow-1 text-white">Logout Now</button>
                <button type="button" onClick={extendSession} className="btn btn-primary btn-sm fw-bold flex-grow-1">Extend Session (1 hr)</button>
              </div>
            </div>
          </div>
        )}

        {/* Desktop Sidebar */}
        <aside className={`d-none d-lg-flex flex-column border-end border-secondary border-opacity-25 bg-dark ${sidebarOpen ? "" : "d-none"}`} style={{ width: sidebarOpen ? 280 : 0, transition: "width 0.3s ease" }}>
          {sidebarOpen && <SidebarContent />}
        </aside>

        {/* Mobile Sidebar */}
        {mobileMenuOpen && (
          <div className="position-fixed top-0 start-0 w-100 h-100 d-lg-none" style={{ zIndex: 1050 }}>
            <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-75" onClick={() => setMobileMenuOpen(false)} />
            <div className="position-relative h-100 shadow-lg bg-dark" style={{ width: 280, zIndex: 1051 }}><SidebarContent /></div>
          </div>
        )}

        {/* Main View Area */}
        <div className="d-flex flex-column flex-grow-1 overflow-auto bg-dark bg-opacity-25">
          {/* Inner Tab Header */}
          <header className="sticky-top bg-dark bg-opacity-95 border-bottom border-secondary border-opacity-25 px-3 py-2 d-flex align-items-center justify-content-between" style={{ zIndex: 1010, backdropFilter: "blur(5px)" }}>
            <div className="d-flex align-items-center gap-2">
              <button type="button" onClick={() => { if (window.innerWidth >= 992) setSidebarOpen(!sidebarOpen); else setMobileMenuOpen(true); }} className="btn btn-sm btn-outline-secondary d-none d-lg-inline-flex">
                <FontAwesomeIcon icon={faBars} />
              </button>
              <h1 className="h6 fw-bold text-white mb-0 text-uppercase">
                {menuCategories.flatMap(c => c.items).find(m => m.id === activeTab)?.label || "Dashboard Desk"}
              </h1>
            </div>
            <div className="d-flex align-items-center gap-2">
              <button type="button" onClick={fetchData} className="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1">
                <FontAwesomeIcon icon={faSync} /> Refresh
              </button>
              <span className={`badge ${logoutTimer < 300 ? "bg-danger" : "bg-dark border border-secondary"} font-monospace py-1 px-2`}>
                <FontAwesomeIcon icon={faClock} className="me-1" /> {formatTime(logoutTimer)}
              </span>
              <button type="button" onClick={logout} className="btn btn-sm btn-danger d-none d-sm-inline"><FontAwesomeIcon icon={faSignOutAlt} className="me-1" />Logout</button>
            </div>
          </header>

          {/* Tab Contents */}
          <main className="flex-grow-1 p-3 p-md-4">

            {/* TAB 1: DASHBOARD OVERVIEW */}
            {activeTab === "dashboard" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 1050 }}>
                {/* Emergency & Quick Dispatch Hub Banner */}
                <div className="card bg-dark border-danger border-2 rounded-4 p-4 text-white shadow">
                  <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
                    <div>
                      <span className="badge bg-danger mb-2 text-uppercase">Admin Quick Dispatch Hub</span>
                      <h4 className="fw-bold mb-1">Print Hub &amp; Database File Manager</h4>
                      <p className="text-secondary small mb-0">
                        Dispatch verified candidate documents across all 11 examination attempts and manage CSV master databases.
                      </p>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      <Link href="/admin/print-hub" className="btn btn-danger fw-bold px-3 py-2 shadow-sm">
                        <FontAwesomeIcon icon={faPrint} className="me-2" /> Open Print Hub
                      </Link>
                      <Link href="/admin/file-manager" className="btn btn-outline-primary fw-bold px-3 py-2 text-white">
                        <FontAwesomeIcon icon={faFolderOpen} className="me-2" /> File Manager
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="card bg-dark bg-opacity-75 border border-secondary border-opacity-50 rounded-4 p-4 text-white shadow-sm">
                  <h5 className="fw-bold mb-1"><FontAwesomeIcon icon={faShieldHalved} className="text-primary me-2" /> System Status &amp; Active Academic Session</h5>
                  <p className="text-secondary small mb-1">Academic Session: <strong className="text-white">{admissionYear} - {parseInt(admissionYear || "2026", 10) + 1}</strong></p>
                  <small className="text-secondary">System Date: <span className="text-info fw-semibold">{formatToWordDate(new Date().toISOString())}</span></small>
                </div>

                <AdmissionUpload />

                {/* Admission Stats */}
                <div>
                  <small className="text-secondary text-uppercase fw-bold d-block mb-2">Online Registration for Admission</small>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="card bg-primary text-white border-0 rounded-4 p-3 shadow-sm border-start border-4 border-light">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <FontAwesomeIcon icon={faClipboardList} size="2x" className="text-white-50" />
                          <span className="display-6 fw-bold mb-0">{totalRegistrations}</span>
                        </div>
                        <small className="text-uppercase fw-semibold text-white-75">Total Registered Candidates</small>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card bg-success bg-opacity-75 text-white border-0 rounded-4 p-3 shadow-sm border-start border-4 border-light">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <FontAwesomeIcon icon={faRupeeSign} size="2x" className="text-white-50" />
                          <span className="h3 fw-bold mb-0 font-monospace">&#8377; {totalRegFees.toLocaleString("en-IN")}</span>
                        </div>
                        <small className="text-uppercase fw-semibold text-white-75">Registration Fee Received</small>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Exam Stats */}
                <div>
                  <small className="text-secondary text-uppercase fw-bold d-block mb-2">Semester Examinations</small>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="card bg-dark border border-secondary border-opacity-50 text-white rounded-4 p-3 shadow-sm">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <small className="text-uppercase text-secondary fw-semibold">Total Exam Forms</small>
                          <FontAwesomeIcon icon={faFileContract} className="text-info" />
                        </div>
                        <h3 className="fw-bold mb-0">{semApplications.length}</h3>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card bg-dark border border-secondary border-opacity-50 text-white rounded-4 p-3 shadow-sm">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <small className="text-uppercase text-secondary fw-semibold">Exam Fee Collected</small>
                          <FontAwesomeIcon icon={faRupeeSign} className="text-info" />
                        </div>
                        <h3 className="fw-bold mb-0 font-monospace text-info">&#8377; {totalSemFees.toLocaleString("en-IN")}</h3>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ADMISSION APPLICATIONS */}
            {activeTab === "applications" && (() => {
              const stats = { SILCHAR: { m: 0, f: 0, t: 0 }, SRIBHUMI: { m: 0, f: 0, t: 0 }, HAILAKANDI: { m: 0, f: 0, t: 0 }, TOTAL: { m: 0, f: 0, t: 0 } };
              registrations.forEach(r => {
                const c = String(r.examCentre || "SILCHAR").toUpperCase();
                const g = String(r.gender || "").toUpperCase();
                const centreKey = (stats as any)[c] ? c as keyof typeof stats : "SILCHAR";
                if (g === "MALE") { stats[centreKey].m++; stats.TOTAL.m++; }
                else if (g === "FEMALE") { stats[centreKey].f++; stats.TOTAL.f++; }
                stats[centreKey].t++; stats.TOTAL.t++;
              });

              return (
                <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 1000 }}>
                  <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-3">
                    <h5 className="fw-bold text-white text-uppercase mb-1"><FontAwesomeIcon icon={faClipboardList} className="text-primary me-2" /> Total Registered Candidates</h5>
                    <small className="text-secondary">Centre-wise and gender-wise statistical breakdown of admission registrations.</small>
                  </div>

                  <div className="card bg-dark border-secondary border-opacity-50 rounded-4 overflow-hidden">
                    <div className="table-responsive">
                      <table className="table table-dark table-hover align-middle mb-0 small">
                        <thead className="table-secondary text-dark text-uppercase">
                          <tr>
                            <th className="px-3 py-2">Exam Centre</th>
                            <th className="px-3 py-2 text-center text-primary">Male</th>
                            <th className="px-3 py-2 text-center text-danger">Female</th>
                            <th className="px-3 py-2 text-center text-success">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {["SILCHAR", "SRIBHUMI", "HAILAKANDI"].map((ctr) => {
                            const k = ctr as keyof typeof stats;
                            return (
                              <tr key={ctr}>
                                <td className="px-3 fw-bold">{ctr}</td>
                                <td className="px-3 text-center font-monospace">{stats[k].m}</td>
                                <td className="px-3 text-center font-monospace">{stats[k].f}</td>
                                <td className="px-3 text-center font-monospace fw-bold bg-dark bg-opacity-50">{stats[k].t}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot className="table-primary text-dark fw-bold">
                          <tr>
                            <td className="px-3 text-uppercase">TOTAL REGISTERED CANDIDATES</td>
                            <td className="px-3 text-center font-monospace">{stats.TOTAL.m}</td>
                            <td className="px-3 text-center font-monospace">{stats.TOTAL.f}</td>
                            <td className="px-3 text-center font-monospace fs-6">{stats.TOTAL.t}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>

                  <div className="card bg-primary bg-opacity-25 border border-primary border-opacity-50 rounded-4 p-4">
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                      <div className="col">
                        <span className="badge bg-primary text-white text-uppercase px-2 py-1 mb-2"><FontAwesomeIcon icon={faFileCsv} className="me-1" /> Data Export Ready</span>
                        <h5 className="fw-bold text-white mb-1">Download Complete Registrations Register</h5>
                        <small className="text-white-70">Generates a CSV file containing <strong className="text-white">{totalRegistrations}</strong> registered candidates.</small>
                      </div>
                      <button type="button" onClick={exportRegistrationsCSV} disabled={totalRegistrations === 0} className="btn btn-primary fw-bold px-4 py-2 text-nowrap">
                        <FontAwesomeIcon icon={faDownload} className="me-2" /> Download csv_REGISTRATIONS.csv
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* TAB 3: ADMISSION SETTINGS & DAT RESULT PUBLICATION */}
            {activeTab === "settings" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 900 }}>
                {/* Result of DAT{yearofExam} CSV Upload */}
                <div className="card bg-dark border-success border-opacity-50 rounded-4 p-4">
                  <div className="d-flex justify-content-between align-items-center border-bottom border-secondary pb-3 mb-3">
                    <div>
                      <h5 className="fw-bold text-success mb-1">
                        <FontAwesomeIcon icon={faAward} className="me-2" /> Result of DAT{admissionYear}
                      </h5>
                      <small className="text-secondary">
                        Upload official result CSV (<code className="text-info">Regd. No, Name of candidate, Mobile No, Email ID, Result</code>)
                      </small>
                    </div>
                    <span className="badge bg-success font-monospace fs-6 px-3 py-1">
                      Selected: {datStats.selected} / {datStats.total}
                    </span>
                  </div>

                  <div className="d-flex gap-2 flex-wrap">
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      className="form-control bg-black text-white border-secondary border-opacity-50"
                      onChange={(e) => setDatCsvFile(e.target.files?.[0] || null)}
                    />
                    <button
                      type="button"
                      onClick={uploadDatCSV}
                      disabled={datLoading || !datCsvFile}
                      className="btn btn-success fw-bold px-4 text-nowrap"
                    >
                      <FontAwesomeIcon icon={faUpload} className="me-1" />
                      {datLoading ? "Publishing..." : `Publish DAT${admissionYear} Results`}
                    </button>
                  </div>
                </div>

                {/* Admission Test Configurations */}
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4">
                  <h5 className="fw-bold text-white mb-3"><FontAwesomeIcon icon={faCalendarAlt} className="text-primary me-2" /> Admission Test Configurations</h5>
                  <div className="row g-3">
                    {[
                      { label: "Year of Admission", value: admissionYear, set: setAdmissionYear, key: "admission_year" },
                      { label: "Name of Examination", value: examName, set: setExamName, key: "exam_name" },
                      { label: "Date of Examination", value: examDate, set: setExamDate, key: "exam_date", ph: "e.g. 15/July/2026" },
                      { label: "Examination Hour", value: examTime, set: setExamTime, key: "exam_time", ph: "e.g. 11:00 AM - 01:00 PM" },
                    ].map((f) => (
                      <div key={f.key} className="col-md-6">
                        <label className="form-label small text-secondary fw-semibold">{f.label}</label>
                        <div className="input-group">
                          <input type="text" className="form-control bg-black text-white border-secondary border-opacity-50" value={f.value} placeholder={f.ph || ""} onChange={(e) => f.set(e.target.value)} />
                          <button type="button" onClick={() => saveSetting(f.key, f.value)} className="btn btn-primary btn-sm px-3">Save</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4">
                  <h5 className="fw-bold text-white mb-3"><FontAwesomeIcon icon={faMapMarkerAlt} className="text-danger me-2" /> Admit Card Venues</h5>
                  <div className="row g-3">
                    {[
                      { label: "SILCHAR", value: venueSilchar, set: setVenueSilchar, key: "venue_silchar", ph: "e.g. Banga Bhawan, Silchar" },
                      { label: "SRIBHUMI", value: venueSribhumi, set: setVenueSribhumi, key: "venue_sribhumi", ph: "e.g. District Library Auditorium" },
                      { label: "HAILAKANDI", value: venueHailakandi, set: setVenueHailakandi, key: "venue_hailakandi", ph: "e.g. Women's College" },
                    ].map((v) => (
                      <div key={v.key} className="col-12">
                        <label className="form-label small text-secondary fw-semibold">Venue for {v.label}</label>
                        <div className="input-group">
                          <input type="text" className="form-control bg-black text-white border-secondary border-opacity-50" value={v.value} placeholder={v.ph} onChange={(e) => v.set(e.target.value)} />
                          <button type="button" onClick={() => saveSetting(v.key, v.value)} className="btn btn-primary btn-sm px-3">Save</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 h-100">
                      <h6 className="fw-bold text-warning mb-2"><FontAwesomeIcon icon={faFileContract} className="me-2" /> Candidate Declaration</h6>
                      <textarea className="form-control bg-black text-white border-secondary border-opacity-50 small mb-3 flex-grow-1" rows={5} value={candidateDeclaration} onChange={(e) => setCandidateDeclaration(e.target.value)} />
                      <button type="button" onClick={() => saveSetting("candidate_declaration", candidateDeclaration)} className="btn btn-primary btn-sm fw-bold w-100">Save Declaration</button>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 h-100">
                      <h6 className="fw-bold text-info mb-2"><FontAwesomeIcon icon={faFileContract} className="me-2" /> Acknowledgement Note</h6>
                      <textarea className="form-control bg-black text-white border-secondary border-opacity-50 small mb-3 flex-grow-1" rows={5} value={ackNote} onChange={(e) => setAckNote(e.target.value)} />
                      <button type="button" onClick={() => saveSetting("acknowledgement_note", ackNote)} className="btn btn-primary btn-sm fw-bold w-100">Save Acknowledgement</button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: SEMESTER EXAM APPLICATIONS */}
            {activeTab === "sem_applications" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 1000 }}>
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-3">
                  <h5 className="fw-bold text-white text-uppercase mb-1"><FontAwesomeIcon icon={faFileContract} className="text-info me-2" /> Semester Examination Applications</h5>
                  <small className="text-secondary">Download confidential paper tabulations and fee ledgers.</small>
                </div>

                <div className="row g-3">
                  <div className="col-md-4">
                    <div className="card bg-primary bg-opacity-25 border-primary border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase text-secondary fw-semibold">Regular Applications</small>
                      <h3 className="fw-bold mb-0 mt-1">{totalRegularApps}</h3>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card bg-warning bg-opacity-25 border-warning border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase text-secondary fw-semibold">Arrears Applications</small>
                      <h3 className="fw-bold mb-0 mt-1">{totalArrearsApps}</h3>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card bg-success bg-opacity-25 border-success border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase text-secondary fw-semibold">Total Fee Collected</small>
                      <h3 className="fw-bold mb-0 mt-1 font-monospace">&#8377; {totalSemFees.toLocaleString("en-IN")}</h3>
                    </div>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-4">
                    <div className="card bg-dark border border-secondary border-opacity-50 rounded-4 p-3 h-100 d-flex flex-column justify-content-between">
                      <div>
                        <h6 className="fw-bold text-primary text-uppercase">Regular Confidential Papers</h6>
                        <small className="text-secondary">{totalRegularApps} candidates</small>
                      </div>
                      <button type="button" onClick={() => generateConfidentialExport("REGULAR")} disabled={totalRegularApps === 0} className="btn btn-primary btn-sm fw-bold w-100 mt-3">
                        <FontAwesomeIcon icon={faDownload} className="me-1" /> csv_REGULAR_CONFIDENTIAL.csv
                      </button>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card bg-dark border border-secondary border-opacity-50 rounded-4 p-3 h-100 d-flex flex-column justify-content-between">
                      <div>
                        <h6 className="fw-bold text-warning text-uppercase">Arrears Confidential Papers</h6>
                        <small className="text-secondary">{totalArrearsApps} candidates</small>
                      </div>
                      <button type="button" onClick={() => generateConfidentialExport("ARREARS")} disabled={totalArrearsApps === 0} className="btn btn-warning btn-sm fw-bold w-100 mt-3 text-dark">
                        <FontAwesomeIcon icon={faDownload} className="me-1" /> csv_ARREARS_CONFIDENTIAL.csv
                      </button>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card bg-dark border border-secondary border-opacity-50 rounded-4 p-3 h-100 d-flex flex-column justify-content-between">
                      <div>
                        <h6 className="fw-bold text-success text-uppercase">Fee Ledger</h6>
                        <small className="text-secondary">{semTotalCount} records</small>
                      </div>
                      <button type="button" onClick={exportSemFeeCSV} disabled={semTotalCount === 0} className="btn btn-success btn-sm fw-bold w-100 mt-3">
                        <FontAwesomeIcon icon={faDownload} className="me-1" /> csv_FEE.csv
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: SEMESTER EXAM SETTINGS */}
            {activeTab === "sem_exam" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 960 }}>
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4">
                  <div className="d-flex justify-content-between align-items-center border-bottom border-secondary pb-3 mb-3">
                    <div>
                      <h5 className="fw-bold text-white mb-0"><FontAwesomeIcon icon={faFileCsv} className="text-success me-2" /> Admitted Students Registry</h5>
                      <small className="text-secondary">Upload roster CSV (Class Roll is Primary Key)</small>
                    </div>
                    <span className="badge bg-success font-monospace fs-6 px-3 py-1">Loaded: {admittedCount.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="d-flex gap-2 flex-wrap">
                    <input type="file" accept=".csv,text/csv" className="form-control bg-black text-white border-secondary border-opacity-50" onChange={(e) => setCsvFile(e.target.files?.[0] || null)} />
                    <button type="button" onClick={uploadCSV} disabled={csvLoading || !csvFile} className="btn btn-success fw-bold px-4 text-nowrap">
                      <FontAwesomeIcon icon={faUpload} className="me-1" /> {csvLoading ? "Importing..." : "Upload CSV"}
                    </button>
                  </div>

                  <div className="row g-3 mt-3">
                    <div className="col-md-6">
                      <div className="p-3 border border-secondary border-opacity-50 rounded-3 bg-black bg-opacity-25">
                        <small className="text-primary fw-bold text-uppercase d-block mb-2">Regular Batch Roll Range (5-digit)</small>
                        <div className="d-flex align-items-center gap-2">
                          <small className="text-secondary">From</small>
                          <input type="text" maxLength={5} className="form-control form-control-sm text-center font-monospace bg-black text-white" value={sem.rollRegularFrom} onChange={(e) => setSem({ ...sem, rollRegularFrom: e.target.value.replace(/\D/g, "") })} style={{ width: 70 }} />
                          <small className="text-secondary">To</small>
                          <input type="text" maxLength={5} className="form-control form-control-sm text-center font-monospace bg-black text-white" value={sem.rollRegularTo} onChange={(e) => setSem({ ...sem, rollRegularTo: e.target.value.replace(/\D/g, "") })} style={{ width: 70 }} />
                          <button type="button" onClick={() => { saveSem("rollRegularFrom", sem.rollRegularFrom); saveSem("rollRegularTo", sem.rollRegularTo); }} className="btn btn-primary btn-sm ms-auto px-3">Save</button>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3 border border-secondary border-opacity-50 rounded-3 bg-black bg-opacity-25">
                        <small className="text-warning fw-bold text-uppercase d-block mb-2">Arrears Batch Roll Range (5-digit)</small>
                        <div className="d-flex align-items-center gap-2">
                          <small className="text-secondary">From</small>
                          <input type="text" maxLength={5} className="form-control form-control-sm text-center font-monospace bg-black text-white" value={sem.rollArrearsFrom} onChange={(e) => setSem({ ...sem, rollArrearsFrom: e.target.value.replace(/\D/g, "") })} style={{ width: 70 }} />
                          <small className="text-secondary">To</small>
                          <input type="text" maxLength={5} className="form-control form-control-sm text-center font-monospace bg-black text-white" value={sem.rollArrearsTo} onChange={(e) => setSem({ ...sem, rollArrearsTo: e.target.value.replace(/\D/g, "") })} style={{ width: 70 }} />
                          <button type="button" onClick={() => { saveSem("rollArrearsFrom", sem.rollArrearsFrom); saveSem("rollArrearsTo", sem.rollArrearsTo); }} className="btn btn-warning btn-sm ms-auto px-3 text-dark fw-bold">Save</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4">
                  <h6 className="fw-bold text-primary text-uppercase mb-2">Main Exam Name</h6>
                  <div className="input-group">
                    <input className="form-control bg-black text-white border-secondary border-opacity-50" value={sem.semExamName || ""} onChange={(e) => setSem({ ...sem, semExamName: e.target.value })} />
                    <button type="button" className="btn btn-primary px-4 fw-bold" onClick={() => saveSem("semExamName", sem.semExamName)}>Save</button>
                  </div>
                </div>

                <div className="card bg-dark border-primary border-opacity-50 rounded-4 p-4">
                  <h5 className="fw-bold text-primary text-uppercase mb-3">Regular Exam Configuration</h5>
                  <div className="row g-3">
                    {[
                      { key: "semexamNameR", label: "Regular Exam Name", type: "text" },
                      { key: "semexamMonthR", label: "Regular Exam Month (MM)", type: "text" },
                      { key: "semexamYearR", label: "Regular Exam Year (YYYY)", type: "text" },
                      { key: "semexamDateR", label: "Regular Exam Date (dd/mmmm/yyyy)", type: "text" },
                    ].map((f) => (
                      <div key={f.key} className="col-md-6">
                        <label className="form-label small text-secondary fw-semibold">{f.label}</label>
                        <div className="input-group">
                          <input type={f.type} className="form-control bg-black text-white border-secondary border-opacity-50" value={(sem as any)[f.key] || ""} onChange={(e) => setSem({ ...sem, [f.key]: e.target.value })} />
                          <button type="button" className="btn btn-primary btn-sm px-3" onClick={() => saveSem(f.key, (sem as any)[f.key])}>Save</button>
                        </div>
                      </div>
                    ))}
                    {[
                      { key: "venue_silchar_R", label: "Regular Exam Venue (SILCHAR)" },
                      { key: "venue_sribhumi_R", label: "Regular Exam Venue (SRIBHUMI)" },
                      { key: "venue_hailakandi_R", label: "Regular Exam Venue (HAILAKANDI)" },
                    ].map((f) => (
                      <div key={f.key} className="col-md-4">
                        <label className="form-label small text-secondary fw-semibold">{f.label}</label>
                        <div className="input-group">
                          <textarea className="form-control bg-black text-white border-secondary border-opacity-50" rows={2} value={(sem as any)[f.key] || ""} onChange={(e) => setSem({ ...sem, [f.key]: e.target.value })} />
                          <button type="button" className="btn btn-primary btn-sm px-3" onClick={() => saveSem(f.key, (sem as any)[f.key])}>Save</button>
                        </div>
                      </div>
                    ))}
                    <div className="col-md-6">
                      <label className="form-label small text-secondary fw-semibold">Regular Exam Fee (Total)</label>
                      <div className="input-group">
                        <input type="text" className="form-control bg-black text-white border-secondary border-opacity-50" value={(sem as any).semexamfeeRegular || ""} onChange={(e) => setSem({ ...sem, semexamfeeRegular: Number(e.target.value) || 0 })} />
                        <button type="button" className="btn btn-primary btn-sm px-3" onClick={() => saveSem("semexamfeeRegular", (sem as any).semexamfeeRegular)}>Save</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card bg-dark border-warning border-opacity-50 rounded-4 p-4">
                  <h5 className="fw-bold text-warning text-uppercase mb-3">First Semester ARREARS Exam</h5>
                  <div className="row g-3">
                    {[
                      { key: "semexamNameA1", label: "First Sem ARREARS Exam Name", type: "text" },
                      { key: "semexamMonthA1", label: "First Sem ARREARS Month (MM)", type: "text" },
                      { key: "semexamYearA1", label: "First Sem ARREARS Year (YYYY)", type: "text" },
                      { key: "semexamDateA1", label: "First Sem ARREARS Date (dd/mmmm/yyyy)", type: "text" },
                    ].map((f) => (
                      <div key={f.key} className="col-md-6">
                        <label className="form-label small text-secondary fw-semibold">{f.label}</label>
                        <div className="input-group">
                          <input type={f.type} className="form-control bg-black text-white border-secondary border-opacity-50" value={(sem as any)[f.key] || ""} onChange={(e) => setSem({ ...sem, [f.key]: e.target.value })} />
                          <button type="button" className="btn btn-warning btn-sm px-3 text-dark fw-bold" onClick={() => saveSem(f.key, (sem as any)[f.key])}>Save</button>
                        </div>
                      </div>
                    ))}
                    {[
                      { key: "venue_silchar_A1", label: "First Sem ARREARS Venue (SILCHAR)" },
                      { key: "venue_sribhumi_A1", label: "First Sem ARREARS Venue (SRIBHUMI)" },
                      { key: "venue_hailakandi_A1", label: "First Sem ARREARS Venue (HAILAKANDI)" },
                    ].map((f) => (
                      <div key={f.key} className="col-md-4">
                        <label className="form-label small text-secondary fw-semibold">{f.label}</label>
                        <div className="input-group">
                          <textarea className="form-control bg-black text-white border-secondary border-opacity-50" rows={2} value={(sem as any)[f.key] || ""} onChange={(e) => setSem({ ...sem, [f.key]: e.target.value })} />
                          <button type="button" className="btn btn-warning btn-sm px-3 text-dark fw-bold" onClick={() => saveSem(f.key, (sem as any)[f.key])}>Save</button>
                        </div>
                      </div>
                    ))}
                    <div className="col-md-6">
                      <label className="form-label small text-secondary fw-semibold">First Sem ARREARS Fee (@ PER PAPER)</label>
                      <div className="input-group">
                        <input type="text" className="form-control bg-black text-white border-secondary border-opacity-50" value={(sem as any).semexamfeeARREARS1 || ""} onChange={(e) => setSem({ ...sem, semexamfeeARREARS1: Number(e.target.value) || 0 })} />
                        <button type="button" className="btn btn-warning btn-sm px-3 text-dark fw-bold" onClick={() => saveSem("semexamfeeARREARS1", (sem as any).semexamfeeARREARS1)}>Save</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card bg-dark border-info border-opacity-50 rounded-4 p-4">
                  <h5 className="fw-bold text-info text-uppercase mb-3">Second Semester ARREARS Exam</h5>
                  <div className="row g-3">
                    {[
                      { key: "semexamNameA2", label: "Second Sem ARREARS Exam Name", type: "text" },
                      { key: "semexamMonthA2", label: "Second Sem ARREARS Month (MM)", type: "text" },
                      { key: "semexamYearA2", label: "Second Sem ARREARS Year (YYYY)", type: "text" },
                      { key: "semexamDateA2", label: "Second Sem ARREARS Date (dd/mmmm/yyyy)", type: "text" },
                    ].map((f) => (
                      <div key={f.key} className="col-md-6">
                        <label className="form-label small text-secondary fw-semibold">{f.label}</label>
                        <div className="input-group">
                          <input type={f.type} className="form-control bg-black text-white border-secondary border-opacity-50" value={(sem as any)[f.key] || ""} onChange={(e) => setSem({ ...sem, [f.key]: e.target.value })} />
                          <button type="button" className="btn btn-info btn-sm px-3 text-dark fw-bold" onClick={() => saveSem(f.key, (sem as any)[f.key])}>Save</button>
                        </div>
                      </div>
                    ))}
                    {[
                      { key: "venue_silchar_A2", label: "Second Sem ARREARS Venue (SILCHAR)" },
                      { key: "venue_sribhumi_A2", label: "Second Sem ARREARS Venue (SRIBHUMI)" },
                      { key: "venue_hailakandi_A2", label: "Second Sem ARREARS Venue (HAILAKANDI)" },
                    ].map((f) => (
                      <div key={f.key} className="col-md-4">
                        <label className="form-label small text-secondary fw-semibold">{f.label}</label>
                        <div className="input-group">
                          <textarea className="form-control bg-black text-white border-secondary border-opacity-50" rows={2} value={(sem as any)[f.key] || ""} onChange={(e) => setSem({ ...sem, [f.key]: e.target.value })} />
                          <button type="button" className="btn btn-info btn-sm px-3 text-dark fw-bold" onClick={() => saveSem(f.key, (sem as any)[f.key])}>Save</button>
                        </div>
                      </div>
                    ))}
                    <div className="col-md-6">
                      <label className="form-label small text-secondary fw-semibold">Second Sem ARREARS Fee (@ PER PAPER)</label>
                      <div className="input-group">
                        <input type="text" className="form-control bg-black text-white border-secondary border-opacity-50" value={(sem as any).semexamfeeARREARS2 || ""} onChange={(e) => setSem({ ...sem, semexamfeeARREARS2: Number(e.target.value) || 0 })} />
                        <button type="button" className="btn btn-info btn-sm px-3 text-dark fw-bold" onClick={() => saveSem("semexamfeeARREARS2", (sem as any).semexamfeeARREARS2)}>Save</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: CERTIFICATE ELIGIBILITY */}
            {activeTab === "cert_eligibility" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: "1000px" }}>
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-3">
                  <h5 className="fw-bold text-white mb-1">
                    <FontAwesomeIcon icon={faListCheck} className="text-info me-2" /> Certificate Eligibility Upload
                  </h5>
                  <small className="text-secondary">
                    Upload pre-approved CSV containing Class Roll, Name, Certificate Type, Year of Passing, and Grade.
                  </small>
                </div>

                <div className="row g-3">
                  <div className="col-md-4">
                    <div className="card bg-info bg-opacity-25 border-info border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase fw-bold text-secondary">Total Eligible</small>
                      <h3 className="fw-bold mb-0 mt-1">{eligibilityStats.total}</h3>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card bg-primary bg-opacity-25 border-primary border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase fw-bold text-secondary">MSPC Eligible</small>
                      <h3 className="fw-bold mb-0 mt-1">{eligibilityStats.mspc}</h3>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card bg-success bg-opacity-25 border-success border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase fw-bold text-secondary">Diploma Eligible</small>
                      <h3 className="fw-bold mb-0 mt-1">{eligibilityStats.diploma}</h3>
                    </div>
                  </div>
                </div>

                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4">
                  <h6 className="fw-bold text-white mb-2">
                    <FontAwesomeIcon icon={faFileCsv} className="text-success me-2" /> Upload Eligibility list via CSV
                  </h6>
                  <div className="d-flex gap-2 flex-wrap">
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      className="form-control bg-black text-white border-secondary border-opacity-50"
                      onChange={(e) => setEligCsvFile(e.target.files?.[0] || null)}
                    />
                    <button
                      type="button"
                      onClick={uploadEligibilityCSV}
                      disabled={eligCsvLoading || !eligCsvFile}
                      className="btn btn-success fw-bold px-4 text-nowrap"
                    >
                      <FontAwesomeIcon icon={faUpload} className="me-1" />
                      {eligCsvLoading ? "Importing..." : "Upload CSV"}
                    </button>
                  </div>
                </div>

                {/* Certificates Issued Register CSV Upload */}
                <div className="card bg-dark border-danger border-opacity-50 rounded-4 p-4 mt-1">
                  <h6 className="fw-bold text-danger mb-2">
                    <FontAwesomeIcon icon={faFileCsv} className="me-2" /> Upload Certificates Issued Register
                  </h6>
                  <p className="small text-secondary mb-3">
                    Upload a CSV of candidates (containing <strong>Class Roll Number</strong>) who have already been issued certificates. This restricts duplicate applications.
                  </p>
                  <div className="d-flex gap-2 flex-wrap">
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      className="form-control bg-black text-white border-secondary border-opacity-50"
                      onChange={(e) => setIssuedCsvFile(e.target.files?.[0] || null)}
                    />
                    <button
                      type="button"
                      onClick={uploadIssuedCSV}
                      disabled={issuedCsvLoading || !issuedCsvFile}
                      className="btn btn-danger fw-bold px-4 text-nowrap"
                    >
                      <FontAwesomeIcon icon={faUpload} className="me-1" />
                      {issuedCsvLoading ? "Processing..." : "Upload Issued Register CSV"}
                    </button>
                  </div>
                </div>

                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 overflow-hidden">
                  <div className="table-responsive">
                    <table className="table table-dark table-hover align-middle mb-0 small">
                      <thead className="table-secondary text-dark text-uppercase">
                        <tr>
                          <th className="px-3 py-2">#</th>
                          <th className="px-3 py-2">Roll No</th>
                          <th className="px-3 py-2">Full Name</th>
                          <th className="px-3 py-2">Certificate Type</th>
                          <th className="px-3 py-2">Year</th>
                          <th className="px-3 py-2">Grade</th>
                          <th className="px-3 py-2 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredEligibility.length === 0 ? (
                          <tr><td colSpan={7} className="text-center text-secondary py-4">No eligibility records uploaded yet.</td></tr>
                        ) : (
                          filteredEligibility.map((e, idx) => (
                            <tr key={e.id}>
                              <td className="px-3 text-secondary">{idx + 1}</td>
                              <td className="px-3 font-monospace fw-bold text-info">{e.classRollNumber}</td>
                              <td className="px-3 text-white">{e.fullName}</td>
                              <td className="px-3">
                                <span className={`badge ${e.certificateType === "DIPLOMA" ? "bg-success" : "bg-primary"}`}>
                                  {e.certificateType}
                                </span>
                              </td>
                              <td className="px-3 font-monospace">{e.yearOfPassing}</td>
                              <td className="px-3">
                                <span className="badge bg-info text-dark font-monospace">{e.grade}</span>
                              </td>
                              <td className="px-3 text-center">
                                <button type="button" onClick={() => deleteEligibilityRecord(e.id)} className="btn btn-sm btn-outline-danger px-2 py-1">
                                  <FontAwesomeIcon icon={faTrash} />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: CERTIFICATE APPLICATIONS */}
            {activeTab === "cert_applications" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 1050 }}>
                {/* Title Card */}
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-3 text-white">
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <div>
                      <h5 className="fw-bold mb-1">
                        <FontAwesomeIcon icon={faGraduationCap} className="text-warning me-2" /> Certificate Applications
                      </h5>
                      <small className="text-secondary">
                        Review, approve, and issue Mark Sheet cum Provisional Certificates (MSPC) and Diploma Certificates.
                      </small>
                    </div>
                    <button type="button" onClick={fetchData} className="btn btn-sm btn-outline-light">
                      <FontAwesomeIcon icon={faSync} className="me-1" /> Refresh List
                    </button>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="row g-3">
                  <div className="col-6 col-md-3">
                    <div className="card bg-dark border border-secondary border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase text-secondary fw-bold">Total Submitted</small>
                      <h3 className="fw-bold mb-0 mt-1">{certApplications.length}</h3>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="card bg-warning bg-opacity-25 border border-warning border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase text-warning fw-bold">Pending Review</small>
                      <h3 className="fw-bold mb-0 mt-1">{certApplications.filter(a => a.status === "SUBMITTED" || a.status === "UNDER_REVIEW").length}</h3>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="card bg-success bg-opacity-25 border border-success border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase text-success fw-bold">Approved / Issued</small>
                      <h3 className="fw-bold mb-0 mt-1">{certApplications.filter(a => a.status === "APPROVED" || a.status === "ISSUED").length}</h3>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="card bg-danger bg-opacity-25 border border-danger border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase text-danger fw-bold">Rejected</small>
                      <h3 className="fw-bold mb-0 mt-1">{certApplications.filter(a => a.status === "REJECTED").length}</h3>
                    </div>
                  </div>
                </div>

                {/* Filter Controls Bar */}
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-3">
                  <div className="row g-3 align-items-center">
                    <div className="col-md-5">
                      <label className="form-label small text-secondary fw-semibold mb-1">Filter by Certificate Type</label>
                      <div className="btn-group w-100" role="group">
                        <button
                          type="button"
                          onClick={() => setCertFilterType("ALL")}
                          className={`btn btn-sm ${certFilterType === "ALL" ? "btn-primary fw-bold" : "btn-outline-secondary text-white-50"}`}
                        >
                          All ({certApplications.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setCertFilterType("MSPC")}
                          className={`btn btn-sm ${certFilterType === "MSPC" ? "btn-primary fw-bold" : "btn-outline-secondary text-white-50"}`}
                        >
                          MSPC ({certApplications.filter(a => a.certificateType === "MSPC").length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setCertFilterType("DIPLOMA")}
                          className={`btn btn-sm ${certFilterType === "DIPLOMA" ? "btn-success fw-bold" : "btn-outline-secondary text-white-50"}`}
                        >
                          Diploma ({certApplications.filter(a => a.certificateType === "DIPLOMA").length})
                        </button>
                      </div>
                    </div>

                    <div className="col-md-7">
                      <label className="form-label small text-secondary fw-semibold mb-1">Filter by Application Status</label>
                      <select
                        className="form-select form-select-sm bg-black text-white border-secondary border-opacity-50"
                        value={certFilterStatus}
                        onChange={(e) => setCertFilterStatus(e.target.value)}
                      >
                        <option value="ALL">All Statuses</option>
                        <option value="SUBMITTED">SUBMITTED (Pending)</option>
                        <option value="APPROVED">APPROVED</option>
                        <option value="ISSUED">ISSUED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Applications Table */}
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 overflow-hidden">
                  <div className="table-responsive">
                    <table className="table table-dark table-hover align-middle mb-0 small">
                      <thead className="table-secondary text-dark text-uppercase">
                        <tr>
                          <th className="px-3 py-2">App No / Roll</th>
                          <th className="px-3 py-2">Candidate Name</th>
                          <th className="px-3 py-2">Type</th>
                          <th className="px-3 py-2">Payment UTR</th>
                          <th className="px-3 py-2">Amount</th>
                          <th className="px-3 py-2">Submitted On</th>
                          <th className="px-3 py-2 text-center">Status</th>
                          <th className="px-3 py-2 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCerts.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="text-center text-secondary py-4">
                              No certificate applications found matching your criteria.
                            </td>
                          </tr>
                        ) : (
                          filteredCerts.map((app) => (
                            <tr key={app.id || app.applicationNo}>
                              <td className="px-3">
                                <div className="fw-bold font-monospace text-info">{app.applicationNo}</div>
                                <small className="text-secondary">Roll: <strong className="text-white font-monospace">{app.classRollNumber}</strong></small>
                              </td>
                              <td className="px-3 fw-semibold text-white">{app.fullName}</td>
                              <td className="px-3">
                                <span className={`badge ${app.certificateType === "DIPLOMA" ? "bg-success" : "bg-primary"}`}>
                                  {app.certificateType}
                                </span>
                              </td>
                              <td className="px-3 font-monospace text-warning">{app.paymentUtr}</td>
                              <td className="px-3 font-monospace">&#8377; {app.paymentAmount || 500}</td>
                              <td className="px-3 text-secondary">{formatToWordDate(app.submittedAt)}</td>
                              <td className="px-3 text-center">
                                {app.status === "SUBMITTED" && <span className="badge bg-warning text-dark">SUBMITTED</span>}
                                {app.status === "APPROVED" && <span className="badge bg-info text-dark">APPROVED</span>}
                                {app.status === "ISSUED" && <span className="badge bg-success">ISSUED</span>}
                                {app.status === "REJECTED" && (
                                  <div>
                                    <span className="badge bg-danger">REJECTED</span>
                                    {app.rejectionReason && (
                                      <div className="text-danger small mt-1" style={{ fontSize: "10px" }}>
                                        {app.rejectionReason}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </td>
                              <td className="px-3 text-center">
                                <div className="d-flex justify-content-center gap-1">
                                  {app.status === "SUBMITTED" && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => handleCertificateStatus(app.applicationNo, "APPROVED")}
                                        className="btn btn-sm btn-success px-2 py-1 text-nowrap fw-bold"
                                        title="Approve Application"
                                      >
                                        <FontAwesomeIcon icon={faCheckCircle} className="me-1" /> Approve
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => { setRejectionAppNo(app.applicationNo); setRejectionReason(""); }}
                                        className="btn btn-sm btn-outline-danger px-2 py-1 text-nowrap"
                                        title="Reject Application"
                                      >
                                        <FontAwesomeIcon icon={faBan} className="me-1" /> Reject
                                      </button>
                                    </>
                                  )}

                                  {app.status === "APPROVED" && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => handleCertificateStatus(app.applicationNo, "ISSUED")}
                                        className="btn btn-sm btn-primary px-2 py-1 text-nowrap fw-bold"

                                        title="Mark as Issued"
                                      >
                                        <FontAwesomeIcon icon={faGraduationCap} className="me-1" /> Issue
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => { setRejectionAppNo(app.applicationNo); setRejectionReason(""); }}
                                        className="btn btn-sm btn-outline-danger px-2 py-1 text-nowrap"
                                        title="Reject Application"
                                      >
                                        <FontAwesomeIcon icon={faBan} />
                                      </button>
                                    </>
                                  )}

                                  {app.status === "ISSUED" && (
                                    <span className="text-success small fw-bold">
                                      <FontAwesomeIcon icon={faCheckCircle} className="me-1" /> Completed
                                    </span>
                                  )}

                                  {app.status === "REJECTED" && (
                                    <button
                                      type="button"
                                      onClick={() => handleCertificateStatus(app.applicationNo, "APPROVED")}
                                      className="btn btn-sm btn-outline-warning px-2 py-1 text-nowrap"
                                      title="Re-open / Approve"
                                    >
                                      Re-open
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Rejection Reason Modal */}
                {rejectionAppNo && (
                  <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center px-3" style={{ backgroundColor: "rgba(0,0,0,0.75)", zIndex: 10000 }}>
                    <div className="card bg-dark border border-danger text-white rounded-4 p-4 shadow-lg w-100" style={{ maxWidth: "450px" }}>
                      <div className="d-flex justify-content-between align-items-center mb-3 border-bottom border-secondary pb-2">
                        <h6 className="fw-bold text-danger mb-0">
                          <FontAwesomeIcon icon={faBan} className="me-2" /> Reject Certificate Application
                        </h6>
                        <button type="button" onClick={() => setRejectionAppNo(null)} className="btn-close btn-close-white" />
                      </div>
                      <p className="small text-secondary mb-3">
                        Rejecting application <strong className="text-white font-monospace">{rejectionAppNo}</strong>. Please state the reason:
                      </p>
                      <textarea
                        className="form-control bg-black text-white border-secondary mb-3 small"
                        rows={3}
                        placeholder="e.g. Invalid UTR Number / Payment Verification Failed"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                      />
                      <div className="d-flex gap-2 justify-content-end">
                        <button type="button" onClick={() => setRejectionAppNo(null)} className="btn btn-sm btn-secondary text-white">Cancel</button>
                        <button
                          type="button"
                          onClick={() => handleCertificateStatus(rejectionAppNo, "REJECTED", rejectionReason || "Payment verification failed")}
                          className="btn btn-sm btn-danger fw-bold"
                        >
                          Confirm Rejection
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: RE-SCRUTINY DESK */}
            {activeTab === "rescrutiny" && (
              <AdminRescrutinyPanel />
            )}

            {/* TAB 8: UPLOAD DOCUMENTS */}
            {activeTab === "uploads" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 800 }}>
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 text-white">
                  <h5 className="fw-bold mb-3"><FontAwesomeIcon icon={faUpload} className="text-primary me-2" /> Publish Documents</h5>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small text-secondary fw-semibold">Upload Category</label>
                      <select className="form-select bg-black text-white border-secondary border-opacity-50" value={uploadType} onChange={(e) => setUploadType(e.target.value)}>
                        <option value="notice">Public Notice / Notification</option>
                        <option value="syllabus">Syllabus</option>
                        <option value="study_material">Study Material</option>
                        <option value="assignment">Assignment File</option>
                        <option value="results">Results Notification</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small text-secondary fw-semibold">Target Registration No (Optional)</label>
                      <input type="text" className="form-control bg-black text-white border-secondary border-opacity-50 font-monospace" placeholder="Leave blank for public" value={uploadRegNum} onChange={(e) => setUploadRegNum(e.target.value)} />
                    </div>
                    <div className="col-12">
                      <label className="form-label small text-secondary fw-semibold">Document Title</label>
                      <input type="text" className="form-control bg-black text-white border-secondary border-opacity-50" placeholder="e.g. Revised Syllabus for 2027" value={uploadTitle} onChange={(e) => setUploadTitle(e.target.value)} />
                    </div>
                    <div className="col-12">
                      <label className="form-label small text-secondary fw-semibold">File (PDF/JPG/PNG)</label>
                      <input type="file" className="form-control bg-black text-white border-secondary border-opacity-50" onChange={(e) => setUploadFile(e.target.files?.[0] || null)} />
                    </div>
                    <div className="col-12 mt-4 text-end">
                      <button type="button" onClick={handleUpload} className="btn btn-primary fw-bold px-4">
                        <FontAwesomeIcon icon={faSave} className="me-2" /> Upload &amp; Publish
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 9: MANAGE UPLOADS */}
            {activeTab === "manage_uploads" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 1000 }}>
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-3 text-white">
                  <h5 className="fw-bold mb-1"><FontAwesomeIcon icon={faFolderOpen} className="text-warning me-2" /> Manage Uploads</h5>
                  <small className="text-secondary">View and manage all published documents and files.</small>
                </div>
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 overflow-hidden">
                  <div className="table-responsive">
                    <table className="table table-dark table-hover align-middle mb-0 small">
                      <thead className="table-secondary text-dark text-uppercase">
                        <tr>
                          <th className="px-3 py-2">ID</th>
                          <th className="px-3 py-2">Type</th>
                          <th className="px-3 py-2">Title</th>
                          <th className="px-3 py-2">Target Reg No</th>
                          <th className="px-3 py-2">Uploaded At</th>
                          <th className="px-3 py-2 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {uploads.length === 0 ? (
                          <tr><td colSpan={6} className="text-center text-secondary py-4">No uploaded documents found.</td></tr>
                        ) : (
                          uploads.map((u) => (
                            <tr key={u.id}>
                              <td className="px-3 text-secondary">{u.id}</td>
                              <td className="px-3 text-uppercase"><span className="badge bg-secondary">{u.uploadType.replace('_', ' ')}</span></td>
                              <td className="px-3 text-white fw-semibold">{u.title}</td>
                              <td className="px-3 font-monospace text-info">{u.registrationNumber || "Public"}</td>
                              <td className="px-3 text-secondary">{formatToWordDate(u.createdAt)}</td>
                              <td className="px-3 text-center">
                                <a href={u.filePath} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-info px-2 py-1" title="View File">
                                  <FontAwesomeIcon icon={faEye} />
                                </a>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 10: REPORTS & EXPORT */}
            {activeTab === "reports" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 900 }}>
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 text-white">
                  <h5 className="fw-bold mb-3"><FontAwesomeIcon icon={faChartLine} className="text-success me-2" /> Administrative Reports &amp; Data Export</h5>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="p-3 border border-secondary border-opacity-50 rounded-3 bg-black bg-opacity-25 h-100 d-flex flex-column justify-content-between">
                        <div>
                          <h6 className="fw-bold text-primary">Registrations Roster</h6>
                          <p className="small text-secondary mb-3">Export all {totalRegistrations} candidate admission records to CSV.</p>
                        </div>
                        <button type="button" onClick={exportRegistrationsCSV} disabled={totalRegistrations === 0} className="btn btn-primary btn-sm fw-bold w-100"><FontAwesomeIcon icon={faDownload} className="me-2" /> csv_REGISTRATIONS.csv</button>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3 border border-secondary border-opacity-50 rounded-3 bg-black bg-opacity-25 h-100 d-flex flex-column justify-content-between">
                        <div>
                          <h6 className="fw-bold text-success">Semester Exam Fee Ledger</h6>
                          <p className="small text-secondary mb-3">Export financial log of {semTotalCount} received exam payments.</p>
                        </div>
                        <button type="button" onClick={exportSemFeeCSV} disabled={semTotalCount === 0} className="btn btn-success btn-sm fw-bold w-100"><FontAwesomeIcon icon={faDownload} className="me-2" /> csv_FEE.csv</button>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3 border border-secondary border-opacity-50 rounded-3 bg-black bg-opacity-25 h-100 d-flex flex-column justify-content-between">
                        <div>
                          <h6 className="fw-bold text-info">Certificate Eligibility Registry</h6>
                          <p className="small text-secondary mb-3">Export all pre-loaded eligibility records ({eligibilityStats.total} total).</p>
                        </div>
                        <button type="button" onClick={exportEligibilityCSV} disabled={eligibilityStats.total === 0} className="btn btn-info btn-sm fw-bold w-100 text-dark"><FontAwesomeIcon icon={faDownload} className="me-2" /> csv_ELIGIBILITY.csv</button>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3 border border-secondary border-opacity-50 rounded-3 bg-black bg-opacity-25 h-100 d-flex flex-column justify-content-between">
                        <div>
                          <h6 className="fw-bold text-warning">Exam Results Master</h6>
                          <p className="small text-secondary mb-3">Export tabulated results for all {examResults.length} registered outcomes.</p>
                        </div>
                        <button type="button" onClick={exportResultsCSV} disabled={examResults.length === 0} className="btn btn-warning btn-sm fw-bold w-100 text-dark"><FontAwesomeIcon icon={faDownload} className="me-2" /> csv_RESULTS.csv</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 11: UPLOAD MARKS */}
            {activeTab === "upload_marks" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 800 }}>
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 text-white">
                  <h5 className="fw-bold mb-3"><FontAwesomeIcon icon={faTable} className="text-warning me-2" /> Upload Final Mark Foils</h5>
                  <div className="alert alert-dark border-secondary border-opacity-50 text-white-50 small mb-4">
                    <strong className="text-warning d-block mb-1"><FontAwesomeIcon icon={faExclamationTriangle} className="me-1" /> Important Notes:</strong>
                    The uploaded CSV must strictly contain 18 columns including Class Roll, Registration No, detailed paper marks (A, T, Total) for Paper I to IV, Grand Total, and Result Status. Ensure correct formatting before tabulation.
                  </div>
                  <div className="d-flex flex-column gap-3">
                    <div>
                      <label className="form-label small text-secondary fw-semibold">Select Mark Foils CSV</label>
                      <input type="file" accept=".csv,text/csv" className="form-control bg-black text-white border-secondary border-opacity-50" onChange={(e) => setMarksFile(e.target.files?.[0] || null)} />
                    </div>
                    <button type="button" onClick={uploadMarksCSV} disabled={marksLoading || !marksFile} className="btn btn-warning fw-bold text-dark w-100 py-2">
                      <FontAwesomeIcon icon={faUpload} className="me-2" /> {marksLoading ? "Tabulating Marks..." : "Upload & Process Mark Foils"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 12: RESULTS & MARK SHEETS */}
            {activeTab === "results" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 900 }}>
                <div className="row g-3">
                  <div className="col-md-4">
                    <div className="card bg-primary bg-opacity-25 border-primary border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase text-secondary fw-semibold">Total Results Processed</small>
                      <h3 className="fw-bold mb-0 mt-1 font-monospace">{examResults.length}</h3>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card bg-success bg-opacity-25 border-success border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase text-success fw-semibold">Total Passed</small>
                      <h3 className="fw-bold mb-0 mt-1 font-monospace">{resultPassCount}</h3>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card bg-danger bg-opacity-25 border-danger border-opacity-50 text-white rounded-4 p-3">
                      <small className="text-uppercase text-danger fw-semibold">Total Failed</small>
                      <h3 className="fw-bold mb-0 mt-1 font-monospace">{resultFailCount}</h3>
                    </div>
                  </div>
                </div>

                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 text-white">
                  <h5 className="fw-bold mb-3"><FontAwesomeIcon icon={faGraduationCap} className="text-info me-2" /> Generate Provisional Mark Sheet</h5>
                  <div className="row g-3 align-items-end">
                    <div className="col-md-8">
                      <label className="form-label small text-secondary fw-semibold">Candidate Class Roll Number (CRN)</label>
                      <input type="text" className="form-control bg-black text-white border-secondary border-opacity-50 font-monospace" placeholder="e.g. 10238" value={rollForMarksheet} onChange={(e) => setRollForMarksheet(e.target.value)} />
                    </div>
                    <div className="col-md-4">
                      <button 
                        type="button" 
                        onClick={() => window.open(`/candidate/documents/sem-mark-sheets?crn=${rollForMarksheet}`, "_blank")} 
                        disabled={!rollForMarksheet} 
                        className="btn btn-info fw-bold text-dark w-100"
                      >
                        <FontAwesomeIcon icon={faPrint} className="me-2" /> View Mark Sheet
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-top border-secondary border-opacity-50 d-flex justify-content-between align-items-center">
                    <span className="small text-secondary">Need to print all documents across all 11 chances?</span>
                    <Link href="/admin/print-hub" className="btn btn-outline-light btn-sm fw-bold">
                      Go to Print Hub <FontAwesomeIcon icon={faExternalLinkAlt} className="ms-1" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 13: UPDATE CONTACT */}
            {activeTab === "contact_update" && (
              <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 800 }}>
                <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 text-white">
                  <h5 className="fw-bold mb-3"><FontAwesomeIcon icon={faUserTag} className="text-primary me-2" /> Student Contact Information Update</h5>
                  
                  {/* Search Form */}
                  <div className="input-group mb-4">
                    <input type="text" className="form-control bg-black text-white border-secondary border-opacity-50 font-monospace" placeholder="Search by Registration No or Class Roll..." value={contactQuery} onChange={(e) => setContactQuery(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") handleContactSearch(); }} />
                    <button type="button" onClick={handleContactSearch} disabled={contactSearching || !contactQuery} className="btn btn-primary px-4 fw-bold">
                      <FontAwesomeIcon icon={faSearch} className="me-2" /> {contactSearching ? "Searching..." : "Search"}
                    </button>
                  </div>

                  {contactMsg && (
                    <div className={`alert small py-2 mb-3 ${contactMsg.startsWith('Error') ? 'alert-danger' : 'alert-info'}`}>
                      {contactMsg}
                    </div>
                  )}

                  {/* Search Results */}
                  {hasSearchedContact && !contactSelected && contactResults.length > 0 && (
                    <div className="list-group list-group-flush border border-secondary border-opacity-50 rounded-3">
                      {contactResults.map((res: any, idx: number) => (
                        <button key={idx} type="button" onClick={() => { setContactSelected(res); setContactNewName(res.fullName); setContactNewMobile(res.mobile); setContactNewEmail(res.email); setContactMsg(""); }} className="list-group-item list-group-item-action bg-dark text-white border-secondary border-opacity-50 d-flex justify-content-between align-items-center py-3">
                          <div>
                            <div className="fw-bold text-info mb-1">{res.fullName}</div>
                            <small className="text-secondary d-block font-monospace">Reg: {res.regNo} | Roll: {res.classRollNumber || "N/A"}</small>
                            <small className="text-white-50"><FontAwesomeIcon icon={faPhone} className="me-1" /> {res.mobile} &bull; {res.email}</small>
                          </div>
                          <FontAwesomeIcon icon={faEdit} className="text-secondary" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Edit Form */}
                  {contactSelected && (
                    <div className="bg-black bg-opacity-25 border border-secondary border-opacity-50 p-4 rounded-3">
                      <div className="d-flex justify-content-between align-items-start mb-3 border-bottom border-secondary border-opacity-50 pb-2">
                        <div>
                          <h6 className="fw-bold text-warning mb-1">Editing Record</h6>
                          <small className="text-secondary font-monospace">Reg No: {contactSelected.regNo} | Class Roll: {contactSelected.classRollNumber}</small>
                        </div>
                        <button type="button" onClick={() => { setContactSelected(null); setContactMsg(""); }} className="btn btn-sm btn-outline-secondary">Cancel</button>
                      </div>

                      <div className="row g-3">
                        <div className="col-12">
                          <label className="form-label small text-secondary fw-semibold">Full Name</label>
                          <input type="text" className="form-control bg-dark text-white border-secondary border-opacity-50" value={contactNewName} onChange={(e) => setContactNewName(e.target.value)} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label small text-secondary fw-semibold">Mobile Number</label>
                          <input type="text" className="form-control bg-dark text-white border-secondary border-opacity-50 font-monospace" value={contactNewMobile} onChange={(e) => setContactNewMobile(e.target.value)} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label small text-secondary fw-semibold">Email ID</label>
                          <input type="email" className="form-control bg-dark text-white border-secondary border-opacity-50 font-monospace" value={contactNewEmail} onChange={(e) => setContactNewEmail(e.target.value)} />
                        </div>
                        <div className="col-12 text-end mt-4">
                          <button type="button" onClick={handleContactSave} disabled={contactSaving} className="btn btn-warning fw-bold px-4 text-dark">
                            <FontAwesomeIcon icon={faSave} className="me-2" /> {contactSaving ? "Saving..." : "Update Details"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

          </main>
        </div>
      </div>

      {/* 3. FOOTER */}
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