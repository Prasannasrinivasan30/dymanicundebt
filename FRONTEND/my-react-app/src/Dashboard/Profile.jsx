import { useEffect, useState } from "react";
import { User, Lock, Save, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import api from "../axios";

export default function Profile() {
  const [profile,  setProfile]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [toast,    setToast]    = useState("");

  // Profile edit state — matches backend User.java field names exactly
  const [editProfile, setEditProfile] = useState({
    fullName: "", email: "", occupation: "",
    monthlySalary: "", companyName: "", workExperience: "", age: "",
  });
  const [savingP, setSavingP] = useState(false);

  // Password change
  const [pwdForm,   setPwdForm]   = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [savingPwd, setSavingPwd] = useState(false);
  const [showPwd,   setShowPwd]   = useState({ current: false, new: false, confirm: false });
  const [pwdError,  setPwdError]  = useState("");

  // ─── FIX: use /api/auth/me (JWT-based) instead of /api/auth/user/{id}
  //          Old code used res.data.fullName but new AuthController wraps
  //          everything inside res.data.user → was returning undefined for all fields.
  //          Also: old /user/{id} was returning the raw User @Entity including
  //          the BCrypt hashed password ($2a$10$...) to the frontend — security risk!
  const fetchProfile = async () => {
    try {
      const res = await api.get("/auth/me");
      // AuthController.getMe() returns: { success: true, user: { id, fullName, ... } }
      const user = res.data.user;   // FIX: was res.data (missing .user)
      setProfile(user);
      setEditProfile({
        fullName:      user.fullName      ?? "",
        email:         user.email         ?? "",
        occupation:    user.occupation    ?? "",
        monthlySalary: user.monthlySalary ?? "",
        companyName:   user.companyName   ?? "",
        workExperience:user.workExperience ?? "",
        age:           user.age           ?? "",
      });
      // Sync sessionStorage so other pages stay up to date
      sessionStorage.setItem("name",          user.fullName      ?? "");
      sessionStorage.setItem("email",         user.email         ?? "");
      sessionStorage.setItem("monthlySalary", user.monthlySalary ?? "");
    } catch {
      setError("Failed to load profile. Please try refreshing.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const handleProfileChange = (e) =>
    setEditProfile((p) => ({ ...p, [e.target.name]: e.target.value }));

  // ─── Save profile changes
  // Uses POST /api/loans/add (which updates user fields + saves loans)
  // with an empty loans array — this is the existing backend endpoint that
  // saves monthlySalary, occupation, companyName, workExperience, age back to DB.
  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingP(true);
    setError("");
    try {
      const res = await api.post("/loans/add", {
        monthlySalary:  editProfile.monthlySalary  ? parseFloat(editProfile.monthlySalary)  : undefined,
        occupation:     editProfile.occupation     || undefined,
        companyName:    editProfile.companyName    || undefined,
        workExperience: editProfile.workExperience ? parseInt(editProfile.workExperience)    : undefined,
        age:            editProfile.age            ? parseInt(editProfile.age)               : undefined,
        loans: [],   // empty — we only want to update the user fields
      });

      if (res.data.success !== false) {
        // Update local state and sessionStorage
        setProfile((p) => ({ ...p, ...editProfile }));
        sessionStorage.setItem("name",          editProfile.fullName);
        sessionStorage.setItem("email",         editProfile.email);
        sessionStorage.setItem("monthlySalary", editProfile.monthlySalary ?? "");
        showToast("Profile updated successfully!");
      }
    } catch (err) {
      setError(err.response?.data?.message ?? "Failed to update profile.");
    } finally {
      setSavingP(false);
    }
  };

  const handlePwdChange = (e) =>
    setPwdForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const savePassword = async (e) => {
    e.preventDefault();
    setPwdError("");
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdError("New passwords do not match.");
      return;
    }
    if (pwdForm.newPassword.length < 8) {
      setPwdError("Password must be at least 8 characters.");
      return;
    }
    setSavingPwd(true);
    try {
      await api.post("/auth/change-password", {
        currentPassword: pwdForm.currentPassword,
        newPassword:     pwdForm.newPassword,
      });
      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      showToast("Password changed successfully!");
    } catch (err) {
      setPwdError(err.response?.data?.message ?? "Failed to change password. Check your current password.");
    } finally {
      setSavingPwd(false);
    }
  };

  const initials = (profile?.fullName ?? sessionStorage.getItem("name") ?? "U")
    .split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  if (loading) return <Loader />;

  return (
    <div style={s.page}>
      {toast && (
        <div style={s.toast}>
          <CheckCircle2 size={15} color="#34d399" /> {toast}
        </div>
      )}

      <h1 style={s.title}>My Profile</h1>

      {error && (
        <div style={s.errorBanner}>
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <div style={s.layout}>
        {/* ── Left: Avatar + Meta ── */}
        <div style={s.leftCol}>
          <div style={s.card}>
            <div style={s.avatarWrap}>
              <div style={s.avatar}>
                <span style={s.avatarText}>{initials}</span>
              </div>
            </div>
            <p style={s.profileName}>{profile?.fullName ?? "—"}</p>
            <p style={s.profileEmail}>{profile?.email ?? "—"}</p>
            <div style={s.divider} />
            <div style={s.metaList}>
              {[
                { label: "Occupation",      value: profile?.occupation      ?? "Not set" },
                { label: "Company",         value: profile?.companyName     ?? "Not set" },
                {
                  label: "Monthly Salary",
                  value: profile?.monthlySalary
                    ? `₹${Number(profile.monthlySalary).toLocaleString("en-IN")}`
                    : "Not set",
                },
                {
                  label: "Work Experience",
                  value: profile?.workExperience
                    ? `${profile.workExperience} years`
                    : "Not set",
                },
                { label: "Age",     value: profile?.age            ?? "Not set" },
                { label: "User ID", value: `#${profile?.id ?? "—"}` },
              ].map((m) => (
                <div key={m.label} style={s.metaRow}>
                  <span style={s.metaLabel}>{m.label}</span>
                  <span style={s.metaValue}>{m.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right: Edit Forms ── */}
        <div style={s.rightCol}>

          {/* Edit Profile */}
          <div style={s.card}>
            <div style={s.sectionHeader}>
              <User size={18} color="#a78bfa" />
              <h2 style={s.sectionTitle}>Edit Profile</h2>
            </div>
            <form onSubmit={saveProfile} style={s.form}>
              <div style={s.row2}>
                <Field label="Full Name" name="fullName" value={editProfile.fullName}
                  onChange={handleProfileChange} placeholder="Your full name" required />
                <Field label="Age" name="age" type="number" value={editProfile.age}
                  onChange={handleProfileChange} placeholder="e.g. 28" />
              </div>
              <Field label="Email Address" name="email" type="email" value={editProfile.email}
                onChange={handleProfileChange} placeholder="you@example.com" required />
              <div style={s.row2}>
                <Field label="Occupation" name="occupation" value={editProfile.occupation}
                  onChange={handleProfileChange} placeholder="e.g. Developer" />
                <Field label="Monthly Salary (₹)" name="monthlySalary" type="number"
                  value={editProfile.monthlySalary} onChange={handleProfileChange} placeholder="e.g. 50000" />
              </div>
              <div style={s.row2}>
                <Field label="Company Name" name="companyName" value={editProfile.companyName}
                  onChange={handleProfileChange} placeholder="Company Ltd" />
                <Field label="Experience (Years)" name="workExperience" type="number"
                  value={editProfile.workExperience} onChange={handleProfileChange} placeholder="e.g. 3" />
              </div>
              <button type="submit" style={s.saveBtn} disabled={savingP}>
                {savingP
                  ? <span style={s.spinner} />
                  : <><Save size={15} style={{ marginRight: 7 }} />Save Changes</>}
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div style={s.card}>
            <div style={s.sectionHeader}>
              <Lock size={18} color="#f472b6" />
              <h2 style={s.sectionTitle}>Change Password</h2>
            </div>
            {pwdError && (
              <div style={{ ...s.errorBanner, marginBottom: 16 }}>
                <AlertCircle size={14} style={{ flexShrink: 0 }} />
                <span>{pwdError}</span>
              </div>
            )}
            <form onSubmit={savePassword} style={s.form}>
              {[
                { name: "currentPassword", label: "Current Password", key: "current" },
                { name: "newPassword",     label: "New Password",     key: "new"     },
                { name: "confirmPassword", label: "Confirm New Password", key: "confirm" },
              ].map((f) => (
                <div key={f.name} style={s.fieldGroup}>
                  <label style={s.label}>{f.label}</label>
                  <div style={s.pwdWrap}>
                    <input
                      name={f.name}
                      type={showPwd[f.key] ? "text" : "password"}
                      value={pwdForm[f.name]}
                      onChange={handlePwdChange}
                      required
                      placeholder="••••••••"
                      style={{ ...s.input, paddingRight: 42 }}
                      onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
                      onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")}
                    />
                    <button type="button" style={s.eyeBtn}
                      onClick={() => setShowPwd((p) => ({ ...p, [f.key]: !p[f.key] }))}
                      tabIndex={-1}>
                      {showPwd[f.key] ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              ))}
              <button type="submit"
                style={{ ...s.saveBtn, background: "linear-gradient(135deg,#db2777,#9d174d)" }}
                disabled={savingPwd}>
                {savingPwd
                  ? <span style={s.spinner} />
                  : <><Lock size={15} style={{ marginRight: 7 }} />Update Password</>}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

// ── Reusable field component ──────────────────────────────────────────────────
function Field({ label, name, type = "text", value, onChange, placeholder, required }) {
  return (
    <div style={s.fieldGroup}>
      <label style={s.label}>{label}</label>
      <input
        name={name} type={type} value={value} onChange={onChange}
        required={required} placeholder={placeholder}
        style={s.input}
        onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
        onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")}
      />
    </div>
  );
}

function Loader() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50vh" }}>
      <div style={{ width: 36, height: 36, border: "3px solid #2a2a4a", borderTop: "3px solid #a78bfa", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );
}

const s = {
  page:          { display: "flex", flexDirection: "column", gap: 20 },
  toast:         { position: "fixed", bottom: 28, right: 28, background: "rgba(13,13,36,0.97)", border: "1px solid #34d39930", borderRadius: 10, padding: "12px 20px", fontSize: 13, color: "#34d399", display: "flex", alignItems: "center", gap: 10, zIndex: 999, backdropFilter: "blur(12px)" },
  title:         { fontSize: "clamp(1.4rem,2.5vw,1.9rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 4, letterSpacing: "-0.02em" },
  errorBanner:   { display: "flex", alignItems: "flex-start", gap: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#f87171" },
  layout:        { display: "grid", gridTemplateColumns: "280px 1fr", gap: 20, alignItems: "start" },
  leftCol:       { display: "flex", flexDirection: "column", gap: 16 },
  rightCol:      { display: "flex", flexDirection: "column", gap: 16 },
  card:          { background: "rgba(13,13,36,0.85)", backdropFilter: "blur(12px)", border: "1px solid #1e1e3a", borderRadius: 16, padding: "24px" },
  avatarWrap:    { display: "flex", justifyContent: "center", marginBottom: 16 },
  avatar:        { width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 24px #7c3aed40" },
  avatarText:    { fontSize: 22, fontWeight: 800, color: "#fff" },
  profileName:   { fontSize: 16, fontWeight: 700, color: "#e0e0f8", textAlign: "center", marginBottom: 4 },
  profileEmail:  { fontSize: 13, color: "#5050a0", textAlign: "center", marginBottom: 4 },
  divider:       { height: 1, background: "#1e1e3a", margin: "16px 0" },
  metaList:      { display: "flex", flexDirection: "column", gap: 10 },
  metaRow:       { display: "flex", justifyContent: "space-between", alignItems: "center" },
  metaLabel:     { fontSize: 12, color: "#4040a0" },
  metaValue:     { fontSize: 13, fontWeight: 600, color: "#8080b0" },
  sectionHeader: { display: "flex", alignItems: "center", gap: 10, marginBottom: 20 },
  sectionTitle:  { fontSize: 15, fontWeight: 700, color: "#d0d0f0" },
  form:          { display: "flex", flexDirection: "column", gap: 16 },
  row2:          { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 },
  fieldGroup:    { display: "flex", flexDirection: "column", gap: 7 },
  label:         { fontSize: 13, fontWeight: 600, color: "#9090b8" },
  input:         { background: "#07071a", border: "1px solid #2a2a4a", borderRadius: 10, padding: "12px 14px", color: "#e0e0f8", fontSize: 14, outline: "none", fontFamily: "inherit", transition: "border-color 0.2s", boxSizing: "border-box", width: "100%" },
  pwdWrap:       { position: "relative" },
  eyeBtn:        { position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#5050a0", cursor: "pointer", display: "flex", alignItems: "center", padding: 4 },
  saveBtn:       { display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", padding: "12px", borderRadius: 10, fontWeight: 700, fontSize: 14, border: "none", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 16px #7c3aed40" },
  spinner:       { width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" },
};