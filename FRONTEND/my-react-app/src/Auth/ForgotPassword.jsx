import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, KeyRound, ArrowLeft, AlertCircle, CheckCircle2, Send } from "lucide-react";
import api from "../axios";

/*
  Two-step flow:
  Step 1 — Enter email  →  POST /api/auth/forgot-password  { email }
  Step 2 — Enter OTP + new password  →  POST /api/auth/reset-password  { email, otp, newPassword }

  Adjust the endpoint names to match your Spring Boot controller if different.
*/

export default function ForgotPassword() {
  const [step, setStep]           = useState(1); // 1 = email, 2 = otp+password
  const [email, setEmail]         = useState("");
  const [otp, setOtp]             = useState("");
  const [newPassword, setNewPwd]  = useState("");
  const [confirmPwd, setConfirm]  = useState("");
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [success, setSuccess]     = useState(false);

  /* ── Step 1: Request OTP ── */
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // POST /api/auth/forgot-password  →  200 OK (email sent)
      await api.post("/auth/forgot-password", { email: email.trim() });
      setStep(2);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "";
      setError(
        typeof msg === "string" && msg.length
          ? msg
          : "Could not send reset email. Check the email address and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ── Step 2: Reset Password ── */
  const handleReset = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPwd) {
      setError("Passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      // POST /api/auth/reset-password  →  200 OK
      await api.post("/auth/reset-password", {
        email:       email.trim(),
        otp:         otp.trim(),
        newPassword,
      });
      setSuccess(true);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "";
      setError(
        typeof msg === "string" && msg.length
          ? msg
          : "Invalid or expired OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ── Success screen ── */
  if (success) {
    return (
      <div style={s.page}>
        <div style={s.bgGlow1} />
        <div style={s.grid} />
        <div style={{ ...s.card, textAlign: "center" }}>
          <div style={s.successIcon}>
            <CheckCircle2 size={36} color="#34d399" />
          </div>
          <h2 style={s.title}>Password Reset!</h2>
          <p style={{ fontSize: 14, color: "#6060a0", lineHeight: 1.7, marginBottom: 28 }}>
            Your password has been updated successfully.<br />
            You can now sign in with your new password.
          </p>
          <Link to="/login" style={s.submitBtn}>
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.bgGlow1} />
      <div style={s.bgGlow2} />
      <div style={s.grid} />

      <div style={s.card}>
        {/* Logo */}
        <Link to="/" style={s.logo}>
          <span style={s.logoIcon}>💳</span>
          <span style={s.logoText}>Un<span style={s.logoAccent}>Debt</span></span>
        </Link>

        {/* Step indicator */}
        <div style={s.stepRow}>
          {[1, 2].map((n) => (
            <div key={n} style={s.stepItem}>
              <div style={{
                ...s.stepCircle,
                background: step >= n ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "#1a1a35",
                border: step >= n ? "none" : "1px solid #2a2a4a",
                color: step >= n ? "#fff" : "#4040a0",
              }}>
                {n}
              </div>
              <span style={{ fontSize: 11, color: step >= n ? "#a78bfa" : "#4040a0", fontWeight: 600 }}>
                {n === 1 ? "Email" : "Reset"}
              </span>
            </div>
          ))}
          <div style={s.stepLine} />
        </div>

        <div style={s.header}>
          <h1 style={s.title}>
            {step === 1 ? "Forgot Password?" : "Reset Password"}
          </h1>
          <p style={s.subtitle}>
            {step === 1
              ? "Enter your registered email. We'll send a reset OTP."
              : `OTP sent to ${email}. Enter it below with your new password.`}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div style={s.errorBanner}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        {/* ── Step 1: Email form ── */}
        {step === 1 && (
          <form onSubmit={handleRequestOtp} style={s.form}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Email address</label>
              <div style={s.iconInput}>
                <Mail size={15} style={s.inputIcon} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setError(""); setEmail(e.target.value); }}
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  style={{ ...s.input, paddingLeft: 38 }}
                  onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
                  onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")}
                />
              </div>
            </div>

            <button type="submit" style={s.submitBtn} disabled={loading}>
              {loading ? (
                <span style={s.spinner} />
              ) : (
                <>
                  <Send size={15} style={{ marginRight: 8 }} />
                  Send Reset OTP
                </>
              )}
            </button>
          </form>
        )}

        {/* ── Step 2: OTP + new password form ── */}
        {step === 2 && (
          <form onSubmit={handleReset} style={s.form}>
            {/* OTP */}
            <div style={s.fieldGroup}>
              <label style={s.label}>OTP from Email</label>
              <div style={s.iconInput}>
                <KeyRound size={15} style={s.inputIcon} />
                <input
                  type="text"
                  inputMode="numeric"
                  value={otp}
                  onChange={(e) => { setError(""); setOtp(e.target.value); }}
                  required
                  placeholder="Enter OTP"
                  maxLength={10}
                  style={{ ...s.input, paddingLeft: 38, letterSpacing: "0.15em" }}
                  onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
                  onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")}
                />
              </div>
            </div>

            {/* New Password */}
            <div style={s.fieldGroup}>
              <label style={s.label}>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => { setError(""); setNewPwd(e.target.value); }}
                required
                placeholder="Min. 8 characters"
                style={s.input}
                onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
                onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")}
              />
            </div>

            {/* Confirm Password */}
            <div style={s.fieldGroup}>
              <label style={s.label}>Confirm New Password</label>
              <input
                type="password"
                value={confirmPwd}
                onChange={(e) => { setError(""); setConfirm(e.target.value); }}
                required
                placeholder="Re-enter new password"
                style={{
                  ...s.input,
                  borderColor: confirmPwd.length > 0
                    ? newPassword === confirmPwd ? "#34d399" : "#ef4444"
                    : "#2a2a4a",
                }}
              />
              {confirmPwd.length > 0 && newPassword === confirmPwd && (
                <div style={s.matchRow}>
                  <CheckCircle2 size={13} color="#34d399" />
                  <span style={{ fontSize: 12, color: "#34d399" }}>Passwords match</span>
                </div>
              )}
            </div>

            <button type="submit" style={s.submitBtn} disabled={loading}>
              {loading ? <span style={s.spinner} /> : "Reset Password"}
            </button>

            {/* Resend */}
            <button
              type="button"
              style={s.resendBtn}
              onClick={() => { setStep(1); setOtp(""); setNewPwd(""); setConfirm(""); setError(""); }}
            >
              ← Use a different email / Resend OTP
            </button>
          </form>
        )}

        <Link to="/login" style={s.backLink}>
          <ArrowLeft size={14} style={{ marginRight: 5 }} />
          Back to Login
        </Link>
      </div>
    </div>
  );
}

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
    position: "absolute", top: "5%", left: "30%",
    width: 500, height: 400, borderRadius: "50%",
    background: "radial-gradient(circle,#7c3aed18 0%,transparent 70%)",
    pointerEvents: "none",
  },
  bgGlow2: {
    position: "absolute", bottom: "5%", right: "25%",
    width: 350, height: 350, borderRadius: "50%",
    background: "radial-gradient(circle,#4f46e510 0%,transparent 70%)",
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
    textDecoration: "none", marginBottom: 28, justifyContent: "center",
  },
  logoIcon: { fontSize: 22 },
  logoText: { fontSize: 20, fontWeight: 800, color: "#f0f0ff", letterSpacing: "-0.02em" },
  logoAccent: { color: "#a78bfa" },

  /* Step indicator */
  stepRow: {
    display: "flex", justifyContent: "center", alignItems: "flex-start",
    gap: 40, marginBottom: 28, position: "relative",
  },
  stepItem: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6, zIndex: 1 },
  stepCircle: {
    width: 30, height: 30, borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 13, fontWeight: 700,
  },
  stepLine: {
    position: "absolute", top: 14, left: "50%",
    transform: "translateX(-50%)",
    width: 60, height: 1, background: "#2a2a4a",
  },

  header: { textAlign: "center", marginBottom: 24 },
  title: { fontSize: 22, fontWeight: 800, color: "#f0f0ff", marginBottom: 8, letterSpacing: "-0.02em" },
  subtitle: { fontSize: 13, color: "#6060a0", lineHeight: 1.6 },
  errorBanner: {
    display: "flex", alignItems: "flex-start", gap: 10,
    background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)",
    borderRadius: 10, padding: "12px 14px",
    fontSize: 13, color: "#f87171",
    marginBottom: 18, lineHeight: 1.5,
  },
  form: { display: "flex", flexDirection: "column", gap: 18 },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 7 },
  label: { fontSize: 13, fontWeight: 600, color: "#9090b8" },
  iconInput: { position: "relative" },
  inputIcon: {
    position: "absolute", left: 12, top: "50%",
    transform: "translateY(-50%)", color: "#5050a0", pointerEvents: "none",
  },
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
  submitBtn: {
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "linear-gradient(135deg,#7c3aed,#4f46e5)",
    color: "#fff", padding: "13px",
    borderRadius: 10, fontWeight: 700, fontSize: 15,
    border: "none", cursor: "pointer",
    fontFamily: "inherit",
    boxShadow: "0 4px 20px #7c3aed50",
    textDecoration: "none",
    marginTop: 4,
  },
  resendBtn: {
    background: "none", border: "none",
    color: "#5050a0", fontSize: 12,
    cursor: "pointer", fontFamily: "inherit",
    textAlign: "center", padding: 0,
  },
  matchRow: { display: "flex", alignItems: "center", gap: 5, marginTop: 5 },
  spinner: {
    width: 18, height: 18,
    border: "2px solid rgba(255,255,255,0.3)",
    borderTop: "2px solid #fff",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
    display: "inline-block",
  },
  successIcon: {
    width: 72, height: 72, borderRadius: "50%",
    background: "rgba(52,211,153,0.1)",
    display: "flex", alignItems: "center", justifyContent: "center",
    margin: "0 auto 20px",
    border: "1px solid rgba(52,211,153,0.25)",
  },
  backLink: {
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 13, color: "#5050a0",
    textDecoration: "none", marginTop: 24,
  },
};