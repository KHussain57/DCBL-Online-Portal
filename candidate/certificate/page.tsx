"use client";

import { useState } from"react";
import Image from"next/image";
import Link from"next/link";
import { FontAwesomeIcon } from"@fortawesome/react-fontawesome";
import { faGraduationCap, faSearch, faCheckCircle, faTimesCircle, faArrowLeft, faRupeeSign, faClock } from"@fortawesome/free-solid-svg-icons";

export default function CertificateApplyPage() {
  const [rollNumber, setRollNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [eligibility, setEligibility] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  
  // Application Form State
  const [applyingFor, setApplyingFor] = useState<any | null>(null);
  const [utr, setUtr] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type:"success" |"danger" } | null>(null);

  const checkEligibility = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rollNumber.trim()) return;
    
    setLoading(true);
    setMessage(null);
    setApplyingFor(null);
    
    try {
      const res = await fetch(`/api/candidate/certificate?roll=${encodeURIComponent(rollNumber.trim())}`);
      const data = await res.json();
      
      if (data.success) {
        setEligibility(data.eligibleRecords || []);
        setApplications(data.pastApps || []);
        setHasSearched(true);
      } else {
        setMessage({ text: data.error ||"Failed to check eligibility.", type:"danger" });
      }
    } catch (err) {
      setMessage({ text:"Network error occurred.", type:"danger" });
    }
    setLoading(false);
  };

  const submitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingFor || !utr.trim()) return;

    setSubmitLoading(true);
    try {
      const res = await fetch("/api/candidate/certificate", {
        method:"POST",
        headers: {"Content-Type":"application/json" },
        body: JSON.stringify({
          classRollNumber: applyingFor.classRollNumber,
          fullName: applyingFor.fullName,
          certificateType: applyingFor.certificateType,
          paymentUtr: utr,
          paymentAmount: 500
        })
      });
      const data = await res.json();
      
      if (data.success) {
        setMessage({ text: `${applyingFor.certificateType} application submitted successfully!`, type:"success" });
        setApplyingFor(null);
        setUtr("");
        // Refresh data
        checkEligibility({ preventDefault: () => {} } as React.FormEvent);
      } else {
        setMessage({ text: data.error ||"Application failed.", type:"danger" });
      }
    } catch (err) {
      setMessage({ text:"Network error occurred during submission.", type:"danger" });
    }
    setSubmitLoading(false);
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor:"var(--dcbl-cream, #FDF8F3)" }}>
      
      {/* HEADER */}
      <header className="py-3 shadow-sm bg-white border-bottom">
        <div className="container d-flex justify-content-between align-items-center">
          <Link href="/">
            <Image src="/brand-name-dcbl-portal.png" alt="DCBL Portal" width={300} height={60} priority className="header-brand-logo" />
          </Link>
          <Link href="/candidate/dashboard" className="btn btn-outline-secondary btn-sm fw-bold">
            <FontAwesomeIcon icon={faArrowLeft} className="me-2" /> Back to Dashboard
          </Link>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="container flex-grow-1 py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-8">
            
            <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
              <div className="card-header text-white p-4" style={{ backgroundColor:"var(--dcbl-steel-blue, #2f4e71)" }}>
                <h4 className="fw-bold mb-1"><FontAwesomeIcon icon={faGraduationCap} className="me-2 text-warning" /> Certificate Eligibility Check</h4>
                <p className="mb-0 small text-white-50">Apply for Mark Sheet cum Provisional Certificate (MSPC) or Diploma Certificate.</p>
              </div>
              <div className="card-body p-4 p-md-5">
                
                {message && (
                  <div className={`alert alert-${message.type} small fw-bold shadow-sm rounded-3`}>
                    {message.text}
                  </div>
                )}

                <form onSubmit={checkEligibility} className="mb-4">
                  <label className="form-label fw-bold text-dark">Enter your Class Roll Number *</label>
                  <div className="input-group input-group-lg shadow-sm">
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="e.g. 10001" 
                      value={rollNumber} 
                      onChange={(e) => setRollNumber(e.target.value)} 
                      required
                      disabled={loading || submitLoading}
                    />
                    <button type="submit" className="btn btn-primary fw-bold px-4" disabled={loading || submitLoading} style={{ backgroundColor:"#882D17", borderColor:"#882D17" }}>
                      <FontAwesomeIcon icon={faSearch} className="me-2" /> {loading ?"Searching..." :"Check"}
                    </button>
                  </div>
                  <div className="form-text mt-2 small text-secondary">Only pre-approved candidates uploaded by the DCBL office will appear.</div>
                </form>

                {hasSearched && (
                  <div className="border-top pt-4">
                    <h5 className="fw-bold text-dark mb-3">Eligibility Results</h5>
                    
                    {eligibility.length === 0 ? (
                      <div className="alert alert-warning d-flex align-items-center shadow-sm">
                        <FontAwesomeIcon icon={faTimesCircle} className="fs-4 me-3 text-danger" />
                        <div>
                          <strong>No eligibility records found.</strong>
                          <br/><small>You are not currently listed as eligible for MSPC or DIPLOMA. Contact the Help Desk if this is an error.</small>
                        </div>
                      </div>
                    ) : (
                      <div className="d-flex flex-column gap-3">
                        {eligibility.map((record, index) => {
                          // Check if already applied
                          const existingApp = applications.find(a => a.certificateType === record.certificateType);
                          
                          return (
                            <div key={index} className="card border border-success border-opacity-50 rounded-3 shadow-sm">
                              <div className="card-body d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                                <div className="col">
                                  <span className={`badge ${record.certificateType === 'MSPC' ? 'bg-primary' : 'bg-success'} mb-2 px-2 py-1`}>
                                    {record.certificateType === 'MSPC' ? 'Mark Sheet & Provisional (MSPC)' : 'Diploma Certificate'}
                                  </span>
                                  <h6 className="fw-bold mb-1">{record.fullName}</h6>
                                  <div className="text-secondary small">
                                    Roll No: <strong className="text-dark">{record.classRollNumber}</strong> &bull; Year: <strong>{record.yearOfPassing}</strong> &bull; Grade: <strong>{record.grade}</strong>
                                  </div>
                                </div>

                                <div className="col">
                                  {existingApp ? (
                                    <span className="badge bg-secondary p-2 border border-dark text-white shadow-sm d-flex align-items-center">
                                      <FontAwesomeIcon icon={faClock} className="me-2" /> Status: {existingApp.status}
                                    </span>
                                  ) : (
                                    <button 
                                      type="button" 
                                      onClick={() => setApplyingFor(record)}
                                      className="btn btn-outline-success fw-bold btn-sm px-3 rounded-pill"
                                    >
                                      Apply Now
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* APPLICATION FORM MODAL (d-inline) */}
            {applyingFor && (
              <div className="card border-0 shadow rounded-4 overflow-hidden mb-5 border-top border-5 border-success">
                <div className="card-body p-4 p-md-5">
                  <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                    <h5 className="fw-bold mb-0 text-success">
                      Apply for {applyingFor.certificateType}
                    </h5>
                    <button type="button" onClick={() => setApplyingFor(null)} className="btn-close"></button>
                  </div>

                  <div className="alert alert-info small border border-info rounded-3">
                    <strong>Fee Requirement:</strong> You must pay <strong className="font-monospace text-dark"><FontAwesomeIcon icon={faRupeeSign}/> 500</strong> for this certificate. Please complete the bank transfer/UPI before submitting this form.
                  </div>

                  <form onSubmit={submitApplication}>
                    <div className="mb-3">
                      <label className="form-label fw-bold small text-secondary">Candidate Name</label>
                      <input type="text" className="form-control bg-light" value={applyingFor.fullName} disabled />
                    </div>
                    <div className="mb-4">
                      <label className="form-label fw-bold">Payment UTR / Reference Number *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="Enter 12-digit UTR number" 
                        value={utr} 
                        onChange={(e) => setUtr(e.target.value)} 
                        required 
                        disabled={submitLoading}
                      />
                    </div>
                    
                    <div className="d-grid gap-2">
                      <button type="submit" className="btn btn-success fw-bold py-2 shadow-sm" disabled={submitLoading}>
                        {submitLoading ?"Submitting..." : `Submit ${applyingFor.certificateType} Application`}
                      </button>
                      <button type="button" onClick={() => setApplyingFor(null)} className="btn btn-light fw-bold" disabled={submitLoading}>
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
      
      {/* FOOTER */}
      <footer className="text-white py-4 mt-auto text-center" style={{ backgroundColor:"var(--dcbl-steel-blue, #2f4e71)" }}>
        <p className="mb-0 small fw-bold">DCBL Online Portal &bull; Distance Education Centre</p>
      </footer>
    </div>
  );
}