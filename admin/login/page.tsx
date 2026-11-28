

/**src/app/admin/login/page.tsx — Bootstrap 5.3 Dark Edition*/"use client";

import { useState, useEffect } from"react";
import { useRouter } from"next/navigation";
import Image from"next/image";
import Link from"next/link";
import { FontAwesomeIcon } from"@fortawesome/react-fontawesome";
import {
  faShieldHalved,
  faLock,
  faUser,
  faArrowRight,
  faSpinner,
  faEye,
  faEyeSlash,
} from"@fortawesome/free-solid-svg-icons";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("admin@dcbl.edu.in");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const showToast = (msg: string, type: string) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const token = localStorage.getItem("dcbl_admin_token");
    const adminUser = localStorage.getItem("dcbl_admin_user");
    if (token && adminUser) {
      router.push("/admin/dashboard");
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/admin-login", {
        method:"POST",
        headers: {"Content-Type":"application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password: password,
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data?.success && data?.token) {
        localStorage.setItem("dcbl_admin_token", data.token);
        localStorage.setItem("dcbl_admin_user", JSON.stringify(data.admin || { username }));
        localStorage.setItem("dcbl_admin_login_time", Date.now().toString());

        showToast("Authentication successful! Redirecting...","success");
        setTimeout(() => {
          router.push("/admin/dashboard");
        }, 800);
      } else {
        setError(data?.error ||"Invalid administrator credentials.");
      }
    } catch {
      setError("Unable to connect to server. Please check your network connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-between text-white" style={{ background:"linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%)" }}>
      {/* Toast Notification */}
      {toast && (
        <div className={`position-fixed top-0 end-0 m-3 px-4 py-2 rounded-3 shadow text-white fw-semibold small ${toast.type ==="error" ?"bg-danger" :"bg-success"}`} style={{ zIndex: 9999 }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="py-4 border-bottom border-dark border-opacity-50">
        <div className="container d-flex justify-content-center">
          <div className="d-flex align-items-center gap-3">
            <Image
              src="/brand-name-dcbl-online-portal-login.png"
              alt="DEC"
              width={375}
              height={75}
              priority
              className="object-fit-contain"
            />
            
          </div>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="container my-auto pb-4">
        <div className="row justify-content-center">
          <div className="col-12 col-md-7 col-lg-5 col-xl-4">
            <div className="card bg-dark bg-opacity-75 text-white border border-secondary border-opacity-50 shadow-lg rounded-4 p-4 p-sm-5" style={{ backdropFilter:"blur(10px)" }}>
              <div className="text-center mb-4">
                <div className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-25 text-primary border border-primary border-opacity-50 rounded-4 p-3 mb-2">
                  <FontAwesomeIcon icon={faShieldHalved} size="2x" />
                </div>
                <h2 className="h5 fw-bold text-uppercase text-white mb-1">Admin Portal Login</h2>
                <small className="text-secondary">Authorized Personnel Only</small>
              </div>

              {error && (
                <div className="alert alert-danger py-2 px-3 small text-center mb-3" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label text-uppercase text-secondary fw-semibold small" style={{ fontSize: 11 }}>
                    Admin Username / Email
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-black bg-opacity-50 border-secondary border-opacity-50 text-secondary">
                      <FontAwesomeIcon icon={faUser} />
                    </span>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="form-control bg-black bg-opacity-50 text-white border-secondary border-opacity-50"
                      placeholder="admin@dcbl.edu.in"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label text-uppercase text-secondary fw-semibold small" style={{ fontSize: 11 }}>
                    Admin Password
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-black bg-opacity-50 border-secondary border-opacity-50 text-secondary">
                      <FontAwesomeIcon icon={faLock} />
                    </span>
                    <input
                      type={showPassword ?"text" :"password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="form-control bg-black bg-opacity-50 text-white border-secondary border-opacity-50"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="btn btn-outline-secondary border-opacity-50 text-secondary"
                    >
                      <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary fw-bold py-2 mt-2 shadow-sm"
                >
                  {loading ? (
                    <>
                      <FontAwesomeIcon icon={faSpinner} spin className="me-2" /> Authenticating...
                    </>
                  ) : (
                    <>
                      Sign In to Dashboard <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                    </>
                  )}
                </button>
              </form>

              <div className="border-top border-secondary border-opacity-50 mt-4 pt-3 text-center">
                <Link href="/" className="small text-info text-decoration-none fw-semibold">
                  &larr; Back to Portal Homepage
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-3 text-center text-secondary small border-top border-dark border-opacity-50">
        <p className="mb-0">&copy; {new Date().getFullYear()} DCBL Online Portal &bull; Distance Education Centre</p>
        <p className="mb-0">Barak Upatyaka Banga Sahitya O Sanskriti Sammelan</p>
      </footer>
    </div>
  );
}
