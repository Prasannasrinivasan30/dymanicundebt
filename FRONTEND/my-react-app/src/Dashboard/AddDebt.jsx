import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, AlertCircle, CheckCircle2 } from "lucide-react";
import api from "../axios";

const LOAN_TYPES = ["Personal", "Home", "Car", "Education", "Credit Card", "Business", "Other"];

export default function AddDebt() {
  const navigate = useNavigate();
  const userId   = sessionStorage.getItem("userId");

  const [form, setForm] = useState({
    debtName: "", loanType: "Personal",
    principalAmount: "", interestRate: "", loanDuration: "",
    minimumPayment: "", paymentDueDate: "",
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState(false);

  // Live EMI preview — standard Indian reducing-balance formula
  const emiPreview = (() => {
    const P = parseFloat(form.principalAmount);
    const r = parseFloat(form.interestRate) / 12 / 100;
    const n = parseInt(form.loanDuration);
    if (!P || !r || !n) return null;
    const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    return isFinite(emi) ? emi.toFixed(2) : null;
  })();

  const handleChange = (e) => {
    setError("");
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  // Convert date from YYYY-MM-DD (HTML input) to DD/MM/YYYY (backend format)
  const formatDateForBackend = (dateStr) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  };

  // Format date for display
  const formatDateDisplay = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit", month: "long", year: "numeric"
    });
  };

  // Min date = today
  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const monthlySalary = parseFloat(sessionStorage.getItem("monthlySalary") || "0");

      await api.post("/loans/add", {
        userId:         Number(userId),
        monthlySalary:  monthlySalary || 0,
        occupation:     sessionStorage.getItem("occupation")     || "Not specified",
        companyName:    sessionStorage.getItem("companyName")    || "Not specified",
        workExperience: parseInt(sessionStorage.getItem("workExperience") || "0"),
        age:            parseInt(sessionStorage.getItem("age")   || "25"),
        loans: [{
          debtName:        form.debtName.trim(),
          loanType:        form.loanType,
          principalAmount: parseFloat(form.principalAmount),
          interestRate:    parseFloat(form.interestRate),
          loanDuration:    parseInt(form.loanDuration),
          minimumPayment:  parseFloat(form.minimumPayment),
          paymentDueDate:  formatDateForBackend(form.paymentDueDate),
        }],
      });

      // ───────────────────────────────────────────────────────────────────────
      // TRIGGER NOTIFICATION IF REMINDER DATE (3 DAYS BEFORE) IS TODAY
      // ───────────────────────────────────────────────────────────────────────
      if (form.paymentDueDate) {
        const dueDateObj = new Date(form.paymentDueDate);
        // Calculate reminder date: 3 days prior
        const reminderDateObj = new Date(dueDateObj.getTime() - 3 * 24 * 60 * 60 * 1000);
        const reminderDateStr = reminderDateObj.toISOString().split("T")[0];
        const todayStr        = new Date().toISOString().split("T")[0];

        if (reminderDateStr === todayStr) {
          try {
            await api.post("/notifications/send", {
              loanName: form.debtName.trim(),
              amount:   form.minimumPayment.toString(),
              dueDate:  formatDateForBackend(form.paymentDueDate)
            });
            console.log("Manual reminder triggered for today.");
          } catch (notifErr) {
            console.error("Failed to trigger manual notification:", notifErr);
            // We don't block the success flow if notification fails
          }
        }
      }

      setSuccess(true);
      setTimeout(() => navigate("/dashboard/manage-debts"), 1500);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "";
      setError(typeof msg === "string" && msg.length
        ? msg
        : "Failed to add debt. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={s.successScreen}>
        <div style={s.successIcon}><CheckCircle2 size={40} color="#34d399" /></div>
        <h2 style={s.successTitle}>Debt Added!</h2>
        <p style={s.successSub}>Redirecting to Manage Debts…</p>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h1 style={s.title}>Add New Debt</h1>
        <p style={s.subtitle}>Enter your loan details to include it in your repayment strategy.</p>
      </div>

      {error && (
        <div style={s.errorBanner}>
          <AlertCircle size={15} style={{ flexShrink: 0 }} /><span>{error}</span>
        </div>
      )}

      <div style={s.layout}>
        <form onSubmit={handleSubmit} style={s.form}>

          <div style={s.fieldGroup}>
            <label style={s.label}>Debt Name</label>
            <input name="debtName" value={form.debtName} onChange={handleChange}
              required placeholder="e.g. HDFC Personal Loan" style={s.input}
              onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
              onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")} />
          </div>

          <div style={s.fieldGroup}>
            <label style={s.label}>Loan Type</label>
            <select name="loanType" value={form.loanType} onChange={handleChange} style={s.select}>
              {LOAN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div style={s.row}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Principal Amount (₹)</label>
              <input name="principalAmount" type="number" min="1" value={form.principalAmount}
                onChange={handleChange} required placeholder="e.g. 500000" style={s.input}
                onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
                onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")} />
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Annual Interest Rate (%)</label>
              <input name="interestRate" type="number" step="0.01" min="0" max="100"
                value={form.interestRate} onChange={handleChange} required
                placeholder="e.g. 12.5" style={s.input}
                onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
                onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")} />
            </div>
          </div>

          <div style={s.row}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Duration (months)</label>
              <input name="loanDuration" type="number" min="1" value={form.loanDuration}
                onChange={handleChange} required placeholder="e.g. 36" style={s.input}
                onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
                onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")} />
            </div>
            <div style={s.fieldGroup}>
              <label style={s.label}>Minimum Monthly Payment (₹)</label>
              <input name="minimumPayment" type="number" min="0" value={form.minimumPayment}
                onChange={handleChange} required placeholder="e.g. 15000" style={s.input}
                onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
                onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")} />
            </div>
          </div>

          {/* ── Payment Due Date — full date picker ── */}
          <div style={s.fieldGroup}>
            <label style={s.label}>
              Payment Due Date
              <span style={s.optional}> — you'll get an email reminder 3 days before</span>
            </label>
            <input
              name="paymentDueDate"
              type="date"
              min={today}
              value={form.paymentDueDate}
              onChange={handleChange}
              style={s.dateInput}
              onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
              onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")}
            />
            {form.paymentDueDate && (
              <span style={s.datePreview}>
                Due: {formatDateDisplay(form.paymentDueDate)}
              </span>
            )}
            <span style={s.dateHint}>
              Email reminder will be sent automatically on{" "}
              {form.paymentDueDate
                ? formatDateDisplay(
                    new Date(new Date(form.paymentDueDate).getTime() - 3 * 24 * 60 * 60 * 1000)
                      .toISOString().split("T")[0]
                  )
                : "3 days before your due date"}
            </span>
          </div>

          <button type="submit" style={s.submitBtn} disabled={loading}>
            {loading
              ? <span style={s.spinner} />
              : <><PlusCircle size={16} style={{ marginRight: 8 }} />Add Debt</>}
          </button>
        </form>

        {/* ── EMI Preview ── */}
        <div style={s.previewCard}>
          <h3 style={s.previewTitle}>EMI Preview</h3>
          <p style={s.previewNote}>Standard Indian reducing-balance formula:</p>
          <code style={s.formula}>EMI = P × r × (1+r)ⁿ / ((1+r)ⁿ − 1)</code>

          {emiPreview ? (
            <>
              <div style={s.emiAmount}>
                ₹{Number(emiPreview).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                <span style={s.emiPer}>/month</span>
              </div>
              <div style={s.emiDetails}>
                {[
                  { label: "Principal",      value: `₹${Number(form.principalAmount).toLocaleString("en-IN")}` },
                  { label: "Rate",           value: `${form.interestRate}% p.a.` },
                  { label: "Duration",       value: `${form.loanDuration} months` },
                  { label: "Total Payable",  value: `₹${(emiPreview * form.loanDuration).toLocaleString("en-IN", { maximumFractionDigits: 0 })}` },
                  { label: "Total Interest", value: `₹${(emiPreview * form.loanDuration - form.principalAmount).toLocaleString("en-IN", { maximumFractionDigits: 0 })}` },
                  { label: "Due Date",       value: form.paymentDueDate ? formatDateDisplay(form.paymentDueDate) : "Not set" },
                  { label: "Reminder Date",  value: form.paymentDueDate
                      ? formatDateDisplay(
                          new Date(new Date(form.paymentDueDate).getTime() - 3 * 24 * 60 * 60 * 1000)
                            .toISOString().split("T")[0]
                        )
                      : "Not set" },
                ].map((r) => (
                  <div key={r.label} style={s.emiRow}>
                    <span style={s.emiLabel}>{r.label}</span>
                    <span style={r.label === "Reminder Date" ? { ...s.emiValue, color: "#a78bfa" } : s.emiValue}>
                      {r.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={s.emiEmpty}>
              <p style={{ color: "#4040a0", fontSize: 14 }}>
                Enter principal, interest rate, and duration to see your EMI preview.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const s = {
  page:         { display: "flex", flexDirection: "column", gap: 24 },
  header:       { marginBottom: 4 },
  title:        { fontSize: "clamp(1.4rem,2.5vw,1.9rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 6, letterSpacing: "-0.02em" },
  subtitle:     { fontSize: 14, color: "#5050a0" },
  errorBanner:  { display: "flex", alignItems: "flex-start", gap: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#f87171" },
  layout:       { display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "start" },
  form:         { background: "rgba(13,13,36,0.85)", backdropFilter: "blur(12px)", border: "1px solid #1e1e3a", borderRadius: 16, padding: "28px", display: "flex", flexDirection: "column", gap: 20 },
  fieldGroup:   { display: "flex", flexDirection: "column", gap: 8 },
  label:        { fontSize: 13, fontWeight: 600, color: "#9090b8" },
  optional:     { fontWeight: 400, color: "#4040a0", fontSize: 11 },
  row:          { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  input:        { background: "#07071a", border: "1px solid #2a2a4a", borderRadius: 10, padding: "12px 14px", color: "#e0e0f8", fontSize: 14, outline: "none", fontFamily: "inherit", transition: "border-color 0.2s", boxSizing: "border-box", width: "100%" },
  select:       { background: "#07071a", border: "1px solid #2a2a4a", borderRadius: 10, padding: "12px 14px", color: "#e0e0f8", fontSize: 14, outline: "none", fontFamily: "inherit", cursor: "pointer" },
  dateInput:    { background: "#07071a", border: "1px solid #2a2a4a", borderRadius: 10, padding: "12px 14px", color: "#e0e0f8", fontSize: 14, outline: "none", fontFamily: "inherit", transition: "border-color 0.2s", boxSizing: "border-box", width: "100%", colorScheme: "dark" },
  datePreview:  { fontSize: 13, color: "#a78bfa", fontWeight: 600, marginTop: 2 },
  dateHint:     { fontSize: 11, color: "#4040a0", lineHeight: 1.6 },
  submitBtn:    { display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", padding: "13px", borderRadius: 10, fontWeight: 700, fontSize: 15, border: "none", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 20px #7c3aed50", marginTop: 4 },
  spinner:      { width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" },
  previewCard:  { background: "rgba(13,13,36,0.85)", backdropFilter: "blur(12px)", border: "1px solid #1e1e3a", borderRadius: 16, padding: "24px", position: "sticky", top: 80 },
  previewTitle: { fontSize: 15, fontWeight: 700, color: "#d0d0f0", marginBottom: 10 },
  previewNote:  { fontSize: 12, color: "#4040a0", marginBottom: 8, lineHeight: 1.5 },
  formula:      { display: "block", fontSize: 11, color: "#a78bfa", background: "#0d0d24", padding: "8px 12px", borderRadius: 8, marginBottom: 20, letterSpacing: "0.02em" },
  emiAmount:    { fontSize: 32, fontWeight: 800, color: "#a78bfa", marginBottom: 20 },
  emiPer:       { fontSize: 14, color: "#5050a0", fontWeight: 400, marginLeft: 4 },
  emiDetails:   { display: "flex", flexDirection: "column", gap: 10 },
  emiRow:       { display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #1a1a30" },
  emiLabel:     { fontSize: 13, color: "#5050a0" },
  emiValue:     { fontSize: 13, fontWeight: 600, color: "#c0c0e0" },
  emiEmpty:     { padding: "24px 0", textAlign: "center" },
  successScreen:{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "50vh", textAlign: "center" },
  successIcon:  { width: 72, height: 72, borderRadius: "50%", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  successTitle: { fontSize: 24, fontWeight: 800, color: "#34d399", marginBottom: 8 },
  successSub:   { fontSize: 14, color: "#5050a0" },
};