
/**src/app/candidate/documents/admission-slip/page.tsx**/

"use client";

import React, { useState, useEffect } from "react";
import {
  // Navigation
  Menu, X, ChevronDown, ChevronUp, ChevronLeft, ChevronRight,
  ArrowLeft, ArrowRight, ArrowUp, ArrowDown, House, ExternalLink,
  MoreHorizontal, MoreVertical,

  // Actions
  Plus, Minus, Check, Trash2, Pencil, Copy, Save, Download, Upload,
  Share2, Search, Filter, RefreshCw, Settings, LogIn, LogOut,

  // Status
  CircleCheck, CircleX, CircleAlert, TriangleAlert, Info, Loader2,
  Bell, Eye, EyeOff,

  // Users and communication
  User, Users, UserPlus, Mail, MessageCircle, Phone, Send,

  // Files and media
  File, FileText, Folder, Image, Video, Music, Camera, Paperclip,

  // Commerce and misc
  ShoppingCart, CreditCard, Heart, Star, Calendar, Clock, MapPin,
  Lock, Unlock, Sun, Moon, Globe, Link,
} from "lucide-react";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowDown,
  faBook,
  faClipboardList,
  faExternalLinkAlt,
  faFileAlt,
  faGraduationCap,
  faCertificate,
  faInfoCircle,
  faLink,
  faPhone,
  faExclamationTriangle,
  faArrowRight,
  faTimes,
  faUserPlus,
  faSignInAlt,
  faHeadset, 
  faArrowLeft,
  faGaugeHigh, 
  faPenToSquare,
  faFileSignature,
  faUserGraduate,
  faAward,
  faCheck
} from "@fortawesome/free-solid-svg-icons";

import { formatUniversalDate } from "@/lib/date-utils";

interface CandidateData {
  crn: string;
  registrationNo: string;
  name: string;
  dob: string;
  motherName: string;
  fatherName: string;
  mobile: string;
  email: string;
  session: string;
  issueDate: string;
  slipRef: string;
  registrationFeeAt: string;
  registrationFeeId: string;
  registrationFeeDt: string;
}

export default function AdmissionSlipPage() {
  const [candidate, setCandidate] = useState<CandidateData>({
    crn: "10999",
    registrationNo: "DAT26-0001",
    name: "ANIRBAN CHOWDHURY",
    dob: "14 August 2001",
    motherName: "SUNITA CHOWDHURY",
    fatherName: "DEBABRATA CHOWDHURY",
    mobile: "+91 98765 43210",
    email: "anirban.chowdhury@example.com",
    session: "2026-2027",
    issueDate: "15 May 2026",
    slipRef: "DCBL/ADM/2026/01042",
    registrationFeeAt: "Rs. 300/-",
    registrationFeeId: "txn_00000000000001",
    registrationFeeDt: "15 May 2026"
  });

  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const storedUser = localStorage.getItem("dcbl_user_session");
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          setCandidate((prev) => ({
            ...prev,
            crn: parsed.crn || prev.crn,
            registrationNo: parsed.crn ? `DCBL-2026-${parsed.crn}` : prev.registrationNo,
            name: parsed.name || prev.name,
            mobile: parsed.mobile || prev.mobile,
            email: parsed.email || prev.email,
            issueDate: new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric"
            })
          }));
        }
      } catch (err) {
        console.warn("Could not load user session data:", err);
      }
    }
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    setIsGenerating(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");

      const element = document.getElementById("admission-slip-document");
      if (!element) return;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff"
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      
      // 10mm margins on top and sides
      const margin = 10;
      const pdfWidth = pdf.internal.pageSize.getWidth() - (margin * 2);
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", margin, margin, pdfWidth, pdfHeight);
      pdf.save(`DCBL_Admission_Slip_${candidate.registrationNo || "Document"}.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("Failed to generate PDF. You can use the Print button to Save as PDF instead.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-vh-100 bg-white py-4 print-wrapper">
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          body {
            background-color: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-wrapper {
            padding: 0 !important;
            margin: 0 !important;
          }
          .d-print-none {
            display: none !important;
          }
          #admission-slip-document {
            padding-top: 0 !important;
            box-shadow: none !important;
          }
        }

        /* Fine, crisp 1px solid black border for tables */
        .pdf-table {
          border-collapse: collapse !important;
          width: 100%;
        }
        .pdf-table, .pdf-table th, .pdf-table td, .pdf-table tr {
          border: 1px solid #d1d5db !important;
        }
      `}} />

      {/* Action Bar (Hidden on Print) */}
      <div className="container mb-4 d-print-none" style={{ maxWidth: "800px" }}>
        <div className="card shadow-sm border-0">
          <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <h5 className="fw-bold mb-0 text-primary">Admission Slip Preview</h5>
              <small className="text-muted">Diploma Course in Bengali Language (DCBL)</small>
            </div>
            <div className="d-flex gap-2">
              <button
                onClick={handlePrint}
                className="btn btn-outline-secondary d-flex align-items-center gap-2"
              >
                Print Slip
              </button>
              <button
                onClick={handleDownloadPDF}
                disabled={isGenerating}
                className="btn btn-primary d-flex align-items-center gap-2"
              >
                {isGenerating ? "Generating..." : "Download PDF"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Document Sheet Container */}
      <div className="container" style={{ maxWidth: "800px" }}>
        <div
          id="admission-slip-document"
          className="bg-white py-4 px-4 px-md-5 mx-auto"
          style={{
            fontFamily: "'Times New Roman', Times, serif",
            color: "#000",
            minHeight: "850px"
          }}
        >
          {/* Header Banner Block */}
          <div className="text-center">
            <img
              src="/images/dcbl-seal.png"
              alt="DCBL Seal"
              style={{ height: "85px", width: "auto" }}
              className="mb-2"
            />
            <div className="serif fs-5 fw-bold text-dark mb-1">Barak Upatyaka Banga Sahitya O Sanskriti Sammelan</div>
            <div className="sans fs-5 fw-bold text-dark mb-1 text-uppercase">DISTANCE EDUCATION CENTRE</div>
            <p className="mb-0 small fw-semibold text-dark">Banga Bhawan, Silchar - 788001</p>
          </div>

          {/* Title Banner */}
          <div
            className="text-center py-2 mb-2 mt-3"
            style={{
              borderTop: "1.5px solid #000000",
              borderBottom: "1.5px solid #000000",
              backgroundColor: "#ffffff"
            }}
          >
            <h4 className="fw-bold mb-0 text-dark text-uppercase">
              ADMISSION SLIP
            </h4>
            <div className="text-dark fs-5">
              Diploma Course in Bengali Language (DCBL)
            </div>
            <div className="fs-5 text-dark">
              Academic Session: <strong>{candidate.session}</strong>
            </div>
          </div>

          {/* Reference Info Row */}
          <div className="d-flex justify-content-between text-dark text-secondary small mb-2">
            <div>
              Slip Ref No: <span className="sans text-secondary" style={{ fontSize: "12px" }}>{candidate.slipRef}</span>
            </div>
            <div>
              Issue Date: <span className="sans text-secondary" style={{ fontSize: "12px" }}>{candidate.issueDate}</span>
            </div>
          </div>

          {/* Note Box */}
          <div className="fw-normal text-dark text-center" style={{ fontSize: "12px" }}>
            This Admission Slip is generated through the DCBL Online Portal and<br />is required to collect candidate profile data for offline admission process.
          </div>
          <div className="fs-6 fw-bold text-dark text-center mb-3">
            Please attach this Admission Slip to the front of your Admission Form.
          </div>

          {/* 9-Row Data Table */}
          <table className="table pdf-table align-middle fs-6 bg-white mb-0">
            <tbody>
              <tr>
                <td className="text-dark bg-white" style={{ width: "40%" }}>
                  1. Admission Registration No. (ARN):
                </td>
                <td className="sans fs-6 fw-bold text-dark bg-white">{candidate.registrationNo}</td>
              </tr>
              <tr>
                <td className="text-dark bg-white">2. Candidate's Name:</td>
                <td className="sans fs-6 fw-bold text-dark bg-white">{candidate.name}</td>
              </tr>
              <tr>
                <td className="text-dark bg-white py-1">3. Date of Birth:</td>
                <td className="sans fs-6 fw-bold text-dark bg-white py-1">{candidate.dob}</td>
              </tr>
              <tr>
                <td className="text-dark bg-white py-1">4. Mother's Name:</td>
                <td className="sans fs-6 fw-bold text-dark bg-white py-1">{candidate.motherName}</td>
              </tr>
              <tr>
                <td className="text-dark bg-white py-1">5. Father's Name:</td>
                <td className="sans fs-6 fw-bold text-dark bg-white py-1">{candidate.fatherName}</td>
              </tr>
              <tr>
                <td className="text-dark bg-white py-1">6. Mobile Number:</td>
                <td className="sans fs-6 fw-bold text-dark bg-white py-1">{candidate.mobile}</td>
              </tr>
              <tr>
                <td className="text-dark bg-white py-1">7. Email ID:</td>
                <td className="sans fs-6 fw-bold text-dark bg-white py-1">{candidate.email}</td>
              </tr>
              <tr>
                <td className="text-dark bg-white py-0">
                  8. Registration Fee Payment Details:<br />
                  (a) Amount Paid<br />
                  (b) Transaction ID<br />
                  (c) Date of Payment
                </td>
                <td className="sans fs-6 fw-bold text-dark bg-white py-0">
                  <br />{candidate.registrationFeeAt}<br />{candidate.registrationFeeId}<br />{candidate.registrationFeeDt}
                </td>
              </tr>
              <tr>
                <td className="text-dark bg-white py-2">
                  9. Submitted by:<br />
                  <span className="ps-2 mt-0">(Signature in full of the applicant)</span>
                </td>
                <td className="text-secondary bg-white text-start py-2">
                  <Check style={{ fontSize: "10px" }} />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}