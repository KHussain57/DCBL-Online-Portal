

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