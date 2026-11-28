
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