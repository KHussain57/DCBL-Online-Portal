"use client";

/**
 * AdminRescrutinyPanel -"Re-scrutiny Desk" tab of the admin dashboard.
 *
 * 1. Sets the publication date of each semester result; the office rule is
 *    applied automatically: students apply within 15 days of publication,
 *    and the re-evaluated mark sheets must be uploaded by the 31st day
 *    counted from the day of publication.
 * 2. Lists every application with its deadline state.
 * 3. Uploads the re-evaluated mark sheet PDF per student (replace allowed).
 */

import { useState, useEffect, useCallback, useRef } from"react";
import { FontAwesomeIcon } from"@fortawesome/react-fontawesome";
import {
  faSync, faSave, faUpload, faDownload, faSpinner,
  faExclamationTriangle, faCheckCircle, faClock, faInfoCircle,
} from"@fortawesome/free-solid-svg-icons";
import { formatUniversalDate } from"@/lib/date-utils";

type RsreWindow = {
  semester:"1" |"2";
  publishedOn: string;
  applyDeadline: string;
  uploadDeadline: string;
  applyOpen: boolean;
  neverOpened: boolean;
  alreadyClosed: boolean;
};

type RsreApp = {
  id: string;
  classRollNumber: string;
  regNo?: string;
  studentName: string;
  mobile?: string;
  semester:"1" |"2";
  category: string;
  type: string;
  papers?: string;
  status:"APPLIED" |"MARKSHEET-UPLOADED";
  appliedAt: string;
  processedAt?: string | null;
  marksheetFileName?: string;
  marksheetSize?: number;
  publishedOn: string;
  applyDeadline: string;
  uploadDeadline: string;
};

const EXAM_LABEL: Record<string, string> = {"1":"First Semester","2":"Second Semester",
};

export default function AdminRescrutinyPanel() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [windows, setWindows] = useState<RsreWindow[]>([]);
  const [apps, setApps] = useState<RsreApp[]>([]);
  const [pub1, setPub1] = useState("");
  const [pub2, setPub2] = useState("");
  const [savingSem, setSavingSem] = useState("");
  const [uploadingId, setUploadingId] = useState("");
  const [downloadingId, setDownloadingId] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeKind, setNoticeKind] = useState<"ok" |"warn">("ok");
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const getToken = () => {
    try {
      return localStorage.getItem("dcbl_admin_token") ||"";
    } catch {
      return"";
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const token = getToken();
      if (!token) {
        setErrorMsg("Session expired. Please log in again as administrator.");
        setLoading(false);
        return;
      }
      const res = await fetch("/api/rescrutiny", {
        headers: { Authorization:"Bearer" + token },
        cache:"no-store",
      });
      if (res.status === 401) {
        setErrorMsg("Session expired. Please log in again as administrator.");
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (!data.success) {
        setErrorMsg(data.error ||"Could not load the Re-scrutiny Desk.");
      } else {
        setWindows(data.windows || []);
        setApps(data.applications || []);
        const pubs = data.settings?.publications || {};
        setPub1(pubs["1"] ||"");
        setPub2(pubs["2"] ||"");
      }
    } catch {
      setErrorMsg("Network problem. Please try again.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const flash = (msg: string, kind:"ok" |"warn") => {
    setNotice(msg);
    setNoticeKind(kind);
  };

  const savePublication = async (sem:"1" |"2") => {
    const value = sem ==="1" ? pub1 : pub2;
    setSavingSem(sem);
    try {
      const res = await fetch("/api/rescrutiny/settings", {
        method:"POST",
        headers: {"Content-Type":"application/json",
          Authorization:"Bearer" + getToken(),
        },
        body: JSON.stringify({ semester: sem, publishedOn: value }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        flash(
          EXAM_LABEL[sem] +" publication date saved. Apply-by and upload-by dates updated.","ok"
        );
        await load();
      } else {
        flash(data.error ||"Could not save the publication date.","warn");
      }
    } catch {
      flash("Network problem. Please try again.","warn");
    }
    setSavingSem("");
  };

  const uploadMarksheet = async (appId: string) => {
    const input = fileRefs.current[appId];
    const file = input && input.files && input.files[0];
    if (!file) {
      flash("Choose the PDF file for" + appId +" first.","warn");
      return;
    }
    setUploadingId(appId);
    try {
      const fd = new FormData();
      fd.append("appId", appId);
      fd.append("file", file);
      const res = await fetch("/api/rescrutiny/upload", {
        method:"POST",
        headers: { Authorization:"Bearer" + getToken() },
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.success) {
        flash(
          (data.replaced ?"Replaced" :"Uploaded") +" the re-evaluated mark sheet for" + appId +". The student can download it from the dashboard now.","ok"
        );
        await load();
      } else {
        flash(data.error ||"Upload failed.","warn");
      }
    } catch {
      flash("Network problem during upload.","warn");
    }
    setUploadingId("");
    if (input) input.value ="";
  };

  const downloadCopy = async (appId: string) => {
    setDownloadingId(appId);
    try {
      const res = await fetch("/api/rescrutiny/download?id=" + encodeURIComponent(appId), {
        headers: { Authorization:"Bearer" + getToken() },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        flash(data.error ||"Download failed.","warn");
      } else {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = appId +"_RE-EVALUATED-MARKSHEET.pdf";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }
    } catch {
      flash("Network problem while downloading.","warn");
    }
    setDownloadingId("");
  };

  const todayStr = () => {
    const d = new Date();
    return (
      d.getFullYear() +"-" +
      String(d.getMonth() + 1).padStart(2,"0") +"-" +
      String(d.getDate()).padStart(2,"0")
    );
  };

  const pending = apps.filter((a) => a.status ==="APPLIED");
  const done = apps.filter((a) => a.status ==="MARKSHEET-UPLOADED");

  const WindowCard = ({ sem }: { sem:"1" |"2" }) => {
    const win = windows.find((w) => w.semester === sem);
    const value = sem ==="1" ? pub1 : pub2;
    const setValue = sem ==="1" ? setPub1 : setPub2;
    return (
      <div className="border rounded-4 p-3 h-100">
        <h6 className="fw-bold mb-2">{EXAM_LABEL[sem]} Result</h6>
        <label className="form-label small mb-1">Result published on</label>
        <div className="d-flex gap-2 mb-2">
          <input
            type="date"
            className="form-control form-control-sm rounded-0"
            value={value}
            max={todayStr()}
            onChange={(e) => setValue(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-primary btn-sm rounded-0 fw-bold"
            disabled={!value || savingSem === sem}
            onClick={() => savePublication(sem)}
          >
            {savingSem === sem ? <FontAwesomeIcon icon={faSpinner} spin /> : (<><FontAwesomeIcon icon={faSave} className="me-1" />Save</>)}
          </button>
        </div>
        {win && win.publishedOn ? (
          <div className="small">
            <div className="d-flex align-items-center gap-1 mb-1">
              <FontAwesomeIcon icon={faClock} className="text-muted" />
              <span>
                Students apply by <strong>{formatUniversalDate(win.applyDeadline)}</strong>
                {""}(15 days)
              </span>
            </div>
            <div className="d-flex align-items-center gap-1">
              <FontAwesomeIcon icon={faCheckCircle} className="text-success" />
              <span>
                Re-evaluated mark sheets uploaded by{""}
                <strong>{formatUniversalDate(win.uploadDeadline)}</strong>
                {""}(31st day from publication)
              </span>
            </div>
            <div className="mt-2">
              {win.applyOpen ? (
                <span className="badge bg-success rounded-0">APPLICATION WINDOW OPEN</span>
              ) : (
                <span className="badge bg-secondary rounded-0">APPLICATION WINDOW CLOSED</span>
              )}
            </div>
          </div>
        ) : (
          <div className="small text-muted">
            Set the publication date when the result is declared - the deadlines
            are then calculated and shown to students automatically.
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="container-fluid px-0 d-flex flex-column gap-3" style={{ maxWidth: 1000 }}>
      <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 text-white">
        <h5 className="fw-bold mb-1">
          <FontAwesomeIcon icon={faSync} className="text-warning me-2" />
          Re-scrutiny / Re-evaluation / Re-examination Desk
        </h5>
        <p className="small mb-0 text-white-50">
          Declare result publication dates, receive student applications, and upload
          the re-evaluated mark sheets within the office deadline.
        </p>
      </div>

      {notice && (
        <div
          className={"alert rounded-0 small" +
            (noticeKind ==="ok" ?"alert-success" :"alert-warning")
          }
        >
          {notice}
        </div>
      )}
      {errorMsg && <div className="alert alert-danger rounded-0 small">{errorMsg}</div>}

      {loading ? (
        <div className="text-center py-5">
          <FontAwesomeIcon icon={faSpinner} spin className="text-primary fs-4" />
        </div>
      ) : (
        <>
          {/* Publication dates */}
          <div className="row g-3">
            <div className="col-md-6"><WindowCard sem="1" /></div>
            <div className="col-md-6"><WindowCard sem="2" /></div>
          </div>

          <div className="alert alert-light border rounded-0 small text-dark d-flex gap-2 mb-0">
            <FontAwesomeIcon icon={faInfoCircle} className="text-primary mt-1" />
            <div>
              Office rule: applications close 15 days after publication; the re-evaluated
              mark sheet of EVERY applicant must be uploaded by the 31st day counted from
              the day of publication. A PDF can be replaced any time by uploading again.
            </div>
          </div>

          {/* Pending uploads */}
          <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 text-white">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">Awaiting re-evaluated mark sheet ({pending.length})</h6>
              {done.length > 0 && (
                <span className="badge bg-success rounded-0">Uploaded {done.length}</span>
              )}
            </div>

            {apps.length === 0 ? (
              <p className="small text-white-50 mb-0">
                No application received yet. Applications appear here the moment a
                student applies from the dashboard.
              </p>
            ) : pending.length === 0 ? (
              <p className="small text-white-50 mb-0">
                All caught up - every application has its re-evaluated mark sheet.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm table-borderless align-middle text-white mb-0">
                  <thead>
                    <tr className="small text-white-50 border-secondary">
                      <th>Reference</th>
                      <th>Student</th>
                      <th>Semester</th>
                      <th>Type</th>
                      <th>Upload by</th>
                      <th style={{ minWidth: 260 }}>Upload re-evaluated mark sheet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map((a) => {
                      const overdue = todayStr() > a.uploadDeadline;
                      return (
                        <tr key={a.id} className="border-secondary border-opacity-25">
                          <td className="small fw-bold">{a.id}</td>
                          <td className="small">
                            {a.studentName}
                            <div className="text-white-50">
                              Roll {a.classRollNumber}
                              {a.regNo ?" |" + a.regNo :""}
                            </div>
                          </td>
                          <td className="small">{EXAM_LABEL[String(a.semester)] || a.semester} ({a.category})</td>
                          <td className="small">{a.type}</td>
                          <td className="small">
                            {overdue ? (
                              <span className="badge bg-danger rounded-0">
                                <FontAwesomeIcon icon={faExclamationTriangle} /> OVERDUE
                              </span>
                            ) : (
                              formatUniversalDate(a.uploadDeadline)
                            )}
                          </td>
                          <td>
                            <div className="d-flex gap-2 align-items-center">
                              <input
                                type="file"
                                accept="application/pdf,.pdf"
                                className="form-control form-control-sm rounded-0"
                                ref={(el) => { fileRefs.current[a.id] = el; }}
                              />
                              <button
                                type="button"
                                className="btn btn-warning btn-sm fw-bold rounded-0 text-dark"
                                disabled={uploadingId === a.id}
                                onClick={() => uploadMarksheet(a.id)}
                              >
                                {uploadingId === a.id ? (
                                  <FontAwesomeIcon icon={faSpinner} spin />
                                ) : (
                                  <><FontAwesomeIcon icon={faUpload} className="me-1" />Upload</>
                                )}
                              </button>
                            </div>
                            {a.papers && (
                              <div className="small text-white-50 mt-1">Papers: {a.papers}</div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Completed */}
          <div className="card bg-dark border-secondary border-opacity-50 rounded-4 p-4 text-white">
            <h6 className="fw-bold mb-3">Completed - re-evaluated mark sheet uploaded ({done.length})</h6>
            {done.length === 0 ? (
              <p className="small text-white-50 mb-0">Nothing uploaded yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm table-borderless align-middle text-white mb-0">
                  <thead>
                    <tr className="small text-white-50 border-secondary">
                      <th>Reference</th>
                      <th>Student</th>
                      <th>Semester</th>
                      <th>Type</th>
                      <th>Uploaded on</th>
                      <th>Copy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {done.map((a) => (
                      <tr key={a.id} className="border-secondary border-opacity-25">
                        <td className="small fw-bold">{a.id}</td>
                        <td className="small">
                          {a.studentName}
                          <div className="text-white-50">Roll {a.classRollNumber}</div>
                        </td>
                        <td className="small">{EXAM_LABEL[String(a.semester)] || a.semester}</td>
                        <td className="small">{a.type}</td>
                        <td className="small">{formatUniversalDate(a.processedAt ||"")}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline-light btn-sm rounded-0"
                            disabled={downloadingId === a.id}
                            onClick={() => downloadCopy(a.id)}
                          >
                            {downloadingId === a.id ? (
                              <FontAwesomeIcon icon={faSpinner} spin />
                            ) : (
                              <><FontAwesomeIcon icon={faDownload} className="me-1" />Download</>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}