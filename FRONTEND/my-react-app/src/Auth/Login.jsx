import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn, AlertCircle } from "lucide-react";
import api from "../axios";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setError("");
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    

    try {
      const res = await api.post("/auth/login", {
        email: form.email.trim(),
        password: form.password,
      });

      // AuthController now returns: { token, user: { id, fullName, email, ... } }
      const { token } = res.data;
      const user = res.data.user;

      sessionStorage.setItem("token", token);
      sessionStorage.setItem("userId", user.id);
      sessionStorage.setItem("name", user.fullName);
      sessionStorage.setItem("email", user.email);
      sessionStorage.setItem("monthlySalary", user.monthlySalary ?? "");
      sessionStorage.setItem("occupation", user.occupation ?? "");
      sessionStorage.setItem("companyName", user.companyName ?? "");
      sessionStorage.setItem("age", user.age ?? "");

      navigate("/dashboard", { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "";
      setError(
        typeof msg === "string" && msg.length
          ? msg
          : "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      {/* ── Background layers ── */}
      <div style={s.bgGlow1} />
      <div style={s.bgGlow2} />
      <div style={s.grid} />

      {/* ── Card ── */}
      <div style={s.card}>
        {/* Logo */}
        <Link to="/" style={s.logo}>
          <span style={s.logoIcon}>💳</span>
          <span style={s.logoText}>Un<span style={s.logoAccent}>Debt</span></span>
        </Link>

        <div style={s.header}>
          <h1 style={s.title}>Welcome back</h1>
          <p style={s.subtitle}>Sign in to your UnDebt account</p>
        </div>

        {/* Error banner */}
        {error && (
          <div style={s.errorBanner}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={s.form}>
          {/* Email */}
          <div style={s.fieldGroup}>
            <label style={s.label}>Email address</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
              placeholder="you@example.com"
              style={s.input}
              onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
              onBlur={(e) => (e.target.style.borderColor = "#2a2a4a")}
            />
          </div>

          {/* Password */}
          <div style={s.fieldGroup}>
            <div style={s.labelRow}>
              <label style={s.label}>Password</label>
              <Link to="/forgot-password" style={s.forgot}>Forgot password?</Link>
            </div>
            <div style={s.pwdWrap}>
              <input
                name="password"
                type={showPwd ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                style={{ ...s.input, paddingRight: 46 }}
                onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
                onBlur={(e) => (e.target.style.borderColor = "#2a2a4a")}
              />
              <button
                type="button"
                style={s.eyeBtn}
                onClick={() => setShowPwd((v) => !v)}
                tabIndex={-1}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" style={s.submitBtn} disabled={loading}>
            {loading ? (
              <span style={s.spinner} />
            ) : (
              <>
                <LogIn size={16} style={{ marginRight: 8 }} />
                Sign In
              </>
            )}
          </button>
        </form>

        <p style={s.switchText}>
          Don't have an account?{" "}
          <Link to="/register" style={s.switchLink}>Create one free</Link>
        </p>
      </div>
    </div>
  );
}

/* ── Styles ── */
const s = {
  page: {
    minHeight: "100vh",
    background: "#08081a",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: "32px 16px",
    fontFamily: "'Sora','Segoe UI',sans-serif",
    position: "relative",
    overflow: "hidden",
  },
  bgGlow1: {
    position: "absolute", top: "-10%", left: "30%",
    width: 500, height: 500, borderRadius: "50%",
    background: "radial-gradient(circle,#7c3aed18 0%,transparent 70%)",
    pointerEvents: "none",
  },
  bgGlow2: {
    position: "absolute", bottom: "-10%", right: "20%",
    width: 400, height: 400, borderRadius: "50%",
    background: "radial-gradient(circle,#4f46e512 0%,transparent 70%)",
    pointerEvents: "none",
  },
  grid: {
    position: "absolute", inset: 0,
    backgroundImage: "linear-gradient(#1e1e3a18 1px,transparent 1px),linear-gradient(90deg,#1e1e3a18 1px,transparent 1px)",
    backgroundSize: "48px 48px",
    pointerEvents: "none",
  },
  card: {
    position: "relative", zIndex: 1,
    width: "100%", maxWidth: 420,
    background: "rgba(13,13,36,0.9)",
    backdropFilter: "blur(20px)",
    border: "1px solid #2a2a4a",
    borderRadius: 20,
    padding: "40px 36px",
    boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(124,58,237,0.08)",
  },
  logo: {
    display: "flex", alignItems: "center", gap: 8,
    textDecoration: "none", marginBottom: 32, justifyContent: "center",
  },
  logoIcon: { fontSize: 22 },
  logoText: { fontSize: 20, fontWeight: 800, color: "#f0f0ff", letterSpacing: "-0.02em" },
  logoAccent: { color: "#a78bfa" },
  header: { textAlign: "center", marginBottom: 28 },
  title: { fontSize: 24, fontWeight: 800, color: "#f0f0ff", marginBottom: 6, letterSpacing: "-0.02em" },
  subtitle: { fontSize: 14, color: "#6060a0" },
  errorBanner: {
    display: "flex", alignItems: "flex-start", gap: 10,
    background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)",
    borderRadius: 10, padding: "12px 14px",
    fontSize: 13, color: "#f87171",
    marginBottom: 20, lineHeight: 1.5,
  },
  form: { display: "flex", flexDirection: "column", gap: 20 },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 8 },
  labelRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 13, fontWeight: 600, color: "#9090b8" },
  forgot: { fontSize: 12, color: "#a78bfa", textDecoration: "none", fontWeight: 500 },
  input: {
    width: "100%",
    background: "#07071a",
    border: "1px solid #2a2a4a",
    borderRadius: 10,
    padding: "12px 14px",
    color: "#e0e0f8",
    fontSize: 14,
    outline: "none",
    fontFamily: "inherit",
    transition: "border-color 0.2s",
    boxSizing: "border-box",
  },
  pwdWrap: { position: "relative" },
  eyeBtn: {
    position: "absolute", right: 12, top: "50%",
    transform: "translateY(-50%)",
    background: "none", border: "none",
    color: "#5050a0", cursor: "pointer",
    display: "flex", alignItems: "center",
    padding: 4,
  },
  submitBtn: {
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "linear-gradient(135deg,#7c3aed,#4f46e5)",
    color: "#fff", padding: "13px",
    borderRadius: 10, fontWeight: 700, fontSize: 15,
    border: "none", cursor: "pointer",
    fontFamily: "inherit",
    boxShadow: "0 4px 20px #7c3aed50",
    transition: "opacity 0.2s",
    marginTop: 4,
  },
  spinner: {
    width: 18, height: 18,
    border: "2px solid rgba(255,255,255,0.3)",
    borderTop: "2px solid #fff",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
    display: "inline-block",
  },
  switchText: { textAlign: "center", fontSize: 13, color: "#5050a0", marginTop: 24 },
  switchLink: { color: "#a78bfa", fontWeight: 600, textDecoration: "none" },
};