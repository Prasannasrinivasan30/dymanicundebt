import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus, AlertCircle, Briefcase, CreditCard, User as UserIcon, ShieldCheck } from "lucide-react";
import api from "../axios";

/* Password strength helper */
const getStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score;
};

const STRENGTH_LABEL = ["", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLOR = ["", "#ef4444", "#f59e0b", "#34d399", "#a78bfa"];

export default function Register() {
  const navigate = useNavigate();

  // Initializing state with every field from the User.java backend entity
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    occupation: "",
    monthlySalary: "",
    companyName: "",
    workExperience: "",
    age: "",
    aadharNumber: "",
    panNumber: "",
  });

  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const strength = getStrength(form.password);

  const handleChange = (e) => {
    setError("");
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Frontend Validations
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    // REPLACE the try block inside handleSubmit:

    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        age: form.age ? parseInt(form.age) : null,
        monthlySalary: form.monthlySalary ? parseFloat(form.monthlySalary) : null,
        occupation: form.occupation || null,
        companyName: form.companyName || null,
        workExperience: form.workExperience ? parseInt(form.workExperience) : null,
        aadharNumber: form.aadharNumber || null,
        panNumber: form.panNumber || null,
      };

      const res = await api.post("/auth/register", payload);

      // AuthController now returns: { token, user: { id, fullName, email, ... } }
      const { token } = res.data;
      const user = res.data.user;

      sessionStorage.setItem("token", token);
      sessionStorage.setItem("userId", user.id);       // key must be "userId" not "id"
      sessionStorage.setItem("name", user.fullName);
      sessionStorage.setItem("email", user.email);
      sessionStorage.setItem("monthlySalary", user.monthlySalary ?? "");
      sessionStorage.setItem("occupation", user.occupation ?? "");
      sessionStorage.setItem("companyName", user.companyName ?? "");
      sessionStorage.setItem("age", user.age ?? "");

      navigate("/dashboard", { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "";
      setError(typeof msg === "string" && msg.length ? msg : "Registration failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  // Focus/Blur Handlers for the interactive purple glow effect
  const handleFocus = (e) => (e.target.style.borderColor = "#7c3aed");
  const handleBlur = (e) => (e.target.style.borderColor = "#2a2a4a");

  return (
    <div style={s.page}>
      {/* Background layers */}
      <div style={s.bgGlow1} />
      <div style={s.bgGlow2} />
      <div style={s.grid} />

      {/* Card */}
      <div style={s.card}>
        {/* Logo */}
        <Link to="/" style={s.logo}>
          <span style={s.logoIcon}>💳</span>
          <span style={s.logoText}>Un<span style={s.logoAccent}>Debt</span></span>
        </Link>

        <div style={s.header}>
          <h1 style={s.title}>Create your account</h1>
          <p style={s.subtitle}>Free forever. No credit card required.</p>
        </div>

        {/* Error */}
        {error && (
          <div style={s.errorBanner}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={s.form}>


          {/* Section: Personal Details */}
          <div style={s.row}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Full Name</label>
              <input
                name="fullName"
                type="text"
                value={form.fullName}
                onChange={handleChange}
                required
                placeholder="John Doe"
                style={s.input}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Age</label>
              <input
                name="age"
                type="number"
                value={form.age}
                onChange={handleChange}
                required
                min="18"
                max="100"
                placeholder="25"
                style={s.input}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
            </div>
          </div>

          <div style={s.fieldGroup}>
            <label style={s.label}>Email Address</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
              placeholder="you@example.com"
              style={s.input}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
          </div>

          {/* Section: Professional Details */}
          <div style={s.row}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Occupation</label>
              <input
                name="occupation"
                type="text"
                value={form.occupation}
                onChange={handleChange}
                placeholder="e.g. Developer"
                style={s.input}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Monthly Salary (₹)</label>
              <input
                name="monthlySalary"
                type="number"
                value={form.monthlySalary}
                onChange={handleChange}
                placeholder="50000"
                style={s.input}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
            </div>
          </div>

          <div style={s.row}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Company Name</label>
              <input
                name="companyName"
                type="text"
                value={form.companyName}
                onChange={handleChange}
                placeholder="Company Ltd"
                style={s.input}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Experience (Years)</label>
              <input
                name="workExperience"
                type="number"
                value={form.workExperience}
                onChange={handleChange}
                placeholder="2"
                style={s.input}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
            </div>
          </div>

          {/* Section: Identity Verification */}
          <div style={s.row}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Aadhar Number</label>
              <input
                name="aadharNumber"
                type="text"
                value={form.aadharNumber}
                onChange={handleChange}
                placeholder="1234 5678 9012"
                style={s.input}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>PAN Number</label>
              <input
                name="panNumber"
                type="text"
                value={form.panNumber}
                onChange={handleChange}
                placeholder="ABCDE1234F"
                style={s.input}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
            </div>
          </div>

          {/* Section: Security */}
          <div style={s.fieldGroup}>
            <label style={s.label}>Password</label>
            <div style={s.pwdWrap}>
              <input
                name="password"
                type={showPwd ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                required
                style={s.input}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
              <button type="button" onClick={() => setShowPwd(!showPwd)} style={s.eyeBtn}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {form.password && (
              <div style={s.strengthRow}>
                <div style={s.strengthBars}>
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} style={{ ...s.strengthBar, background: i <= strength ? STRENGTH_COLOR[strength] : "#1e1e3a" }} />
                  ))}
                </div>
                <span style={{ fontSize: 11, color: STRENGTH_COLOR[strength] }}>{STRENGTH_LABEL[strength]}</span>
              </div>
            )}
          </div>

          <div style={s.fieldGroup}>
            <label style={s.label}>Confirm Password</label>
            <div style={s.pwdWrap}>
              <input
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                value={form.confirmPassword}
                onChange={handleChange}
                required
                style={s.input}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={s.eyeBtn}>
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" style={s.submitBtn} disabled={loading}>
            {loading ? (
              <span style={s.spinner} />
            ) : (
              <>
                <UserPlus size={16} style={{ marginRight: 8 }} />
                Create Account
              </>
            )}
          </button>
        </form>

        <p style={s.switchText}>
          Already have an account?{" "}
          <Link to="/login" style={s.switchLink}>Sign in</Link>
        </p>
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
    position: "absolute", top: "-10%", right: "25%",
    width: 500, height: 500, borderRadius: "50%",
    background: "radial-gradient(circle,#7c3aed18 0%,transparent 70%)",
    pointerEvents: "none",
  },
  bgGlow2: {
    position: "absolute", bottom: "-10%", left: "20%",
    width: 400, height: 400, borderRadius: "50%",
    background: "radial-gradient(circle,#4f46e512 0%,transparent 70%)",
    pointerEvents: "none",
  },
  grid: {
    position: "absolute", inset: 0,
    backgroundImage:
      "linear-gradient(#1e1e3a18 1px,transparent 1px),linear-gradient(90deg,#1e1e3a18 1px,transparent 1px)",
    backgroundSize: "48px 48px",
    pointerEvents: "none",
  },
  card: {
    position: "relative", zIndex: 1,
    width: "100%", maxWidth: 440,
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
  header: { textAlign: "center", marginBottom: 24 },
  title: { fontSize: 22, fontWeight: 800, color: "#f0f0ff", marginBottom: 6, letterSpacing: "-0.02em" },
  subtitle: { fontSize: 13, color: "#6060a0" },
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
  optional: { fontWeight: 400, color: "#4040a0", fontSize: 11 },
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
  rupeeWrap: { position: "relative" },
  rupeeSign: {
    position: "absolute", left: 12, top: "50%",
    transform: "translateY(-50%)",
    fontSize: 14, color: "#5050a0", pointerEvents: "none",
  },
  pwdWrap: { position: "relative" },
  eyeBtn: {
    position: "absolute", right: 12, top: "50%",
    transform: "translateY(-50%)",
    background: "none", border: "none",
    color: "#5050a0", cursor: "pointer",
    display: "flex", alignItems: "center", padding: 4,
  },
  strengthRow: { display: "flex", alignItems: "center", gap: 10, marginTop: 6 },
  strengthBars: { display: "flex", gap: 4, flex: 1 },
  strengthBar: { height: 3, flex: 1, borderRadius: 2, transition: "background 0.3s" },
  matchRow: { display: "flex", alignItems: "center", gap: 5, marginTop: 5 },
  submitBtn: {
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "linear-gradient(135deg,#7c3aed,#4f46e5)",
    color: "#fff", padding: "13px",
    borderRadius: 10, fontWeight: 700, fontSize: 15,
    border: "none", cursor: "pointer",
    fontFamily: "inherit",
    boxShadow: "0 4px 20px #7c3aed50",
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
  switchText: { textAlign: "center", fontSize: 13, color: "#5050a0", marginTop: 22 },
  switchLink: { color: "#a78bfa", fontWeight: 600, textDecoration: "none" },
};