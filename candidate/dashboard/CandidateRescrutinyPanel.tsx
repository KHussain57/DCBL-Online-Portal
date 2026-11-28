"use client";
import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faSpinner,
  faCheckCircle,
  faExclamationTriangle,
  faFileAlt,
  faIndianRupeeSign
} from "@fortawesome/free-solid-svg-icons";

export default function CandidateRescrutinyPanel() {
  const [roll, setRoll] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [selectedPapers, setSelectedPapers] = useState<string[]>([]);
  const [paymentUtr, setPaymentUtr] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roll.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`/api/candidate/results?roll=${encodeURIComponent(roll.trim())}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "No examination result record found for this roll number.");
      } else {
        setResult(data.student || data);
      }
    } catch {
      setError("Unable to connect to result verification server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const togglePaper = (p: string) => {
    setSelectedPapers(prev =>
      prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]
    );
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPapers.length === 0 || !paymentUtr.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="card border-0 shadow-sm rounded-0 bg-white p-4">
      <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-4">
        <FontAwesomeIcon icon={faFileAlt} className="text-primary fs-4" />
        <div>
          <h5 className="fw-bold text-dark mb-0">Application for Re-scrutiny / Re-checking</h5>
          <small className="text-muted">Diploma Course in Bengali Language (DCBL)</small>
        </div>
      </div>

      {!result && !submitted && (
        <form onSubmit={handleLookup} className="mb-4" style={{ maxWidth: "480px" }}>
          <p className="small text-muted mb-3">
            Enter your official Class Roll Number to view paper-wise marks and apply for re-scrutiny.
          </p>
          {error && (
            <div className="alert alert-warning rounded-0 small mb-3 border-0">
              <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
              {error}
            </div>
          )}
          <div className="input-group">
            <input
              type="text"
              className="form-control rounded-0 font-monospace"
              placeholder="e.g. 10001"
              value={roll}
              onChange={(e) => setRoll(e.target.value)}
              required
            />
            <button type="submit" disabled={loading} className="btn btn-primary rounded-0 fw-bold px-4">
              {loading ? <FontAwesomeIcon icon={faSpinner} spin /> : <>Verify Roll <FontAwesomeIcon icon={faSearch} className="ms-1" /></>}
            </button>
          </div>
        </form>
      )}

      {result && !submitted && (
        <div className="border bg-light p-3 rounded-0 mb-4">
          <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
            <div>
              <span className="small text-muted d-block">Student Profile</span>
              <h6 className="fw-bold text-dark mb-0">{result.fullName || result.name} (Roll: {roll})</h6>
            </div>
            <button type="button" onClick={() => { setResult(null); setSelectedPapers([]); }} className="btn btn-sm btn-outline-secondary rounded-0">
              Change Roll
            </button>
          </div>

          <form onSubmit={handleApply} className="d-flex flex-column gap-3">
            <label className="form-label fw-bold small text-dark mb-1">Select Papers for Re-scrutiny (₹200 per paper):</label>
            <div className="row g-2">
              {["Paper-I", "Paper-II", "Paper-III", "Paper-IV"].map((p) => (
                <div className="col-6 col-sm-3" key={p}>
                  <div className="form-check p-2 border bg-white">
                    <input
                      type="checkbox"
                      className="form-check-input ms-0 me-2"
                      id={`resc_${p}`}
                      checked={selectedPapers.includes(p)}
                      onChange={() => togglePaper(p)}
                    />
                    <label className="form-check-label small fw-bold" htmlFor={`resc_${p}`}>
                      {p}
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="row g-3 mt-2">
              <div className="col-md-6">
                <label className="form-label fw-bold small text-dark">Total Fee Payable</label>
                <div className="form-control rounded-0 bg-white fw-bold text-primary font-monospace">
                  ₹{selectedPapers.length * 200}
                </div>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold small text-dark">Payment UTR / Ref *</label>
                <input
                  type="text"
                  className="form-control rounded-0 font-monospace bg-white"
                  placeholder="Enter transaction reference"
                  value={paymentUtr}
                  onChange={(e) => setPaymentUtr(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={selectedPapers.length === 0 || !paymentUtr.trim()}
                className="btn btn-success rounded-0 fw-bold px-4 py-2"
              >
                Submit Re-scrutiny Application
              </button>
            </div>
          </form>
        </div>
      )}

      {submitted && (
        <div className="alert alert-success rounded-0 border-0 p-4">
          <div className="d-flex align-items-center gap-2 mb-2">
            <FontAwesomeIcon icon={faCheckCircle} className="fs-4 text-success" />
            <h5 className="fw-bold mb-0">Re-scrutiny Application Submitted Successfully!</h5>
          </div>
          <p className="small mb-3">
            Your application for <strong>{selectedPapers.join(", ")}</strong> has been recorded with Payment Ref: <code>{paymentUtr}</code>.
            Results will be updated after official re-checking.
          </p>
          <button type="button" onClick={() => { setSubmitted(false); setResult(null); setSelectedPapers([]); setPaymentUtr(""); }} className="btn btn-outline-dark btn-sm rounded-0">
            Submit Another Application
          </button>
        </div>
      )}
    </div>
  );
}