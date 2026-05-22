import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2, AlertCircle, CheckCircle2, X, Save } from "lucide-react";
import api from "../axios";

const LOAN_TYPES = ["Personal", "Home", "Car", "Education", "Credit Card", "Business", "Other"];

export default function ManageDebts() {
  const userId = sessionStorage.getItem("userId");
  const [debts,    setDebts]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [editId,   setEditId]   = useState(null);
  const [editForm, setEditForm] = useState({});
  const [delId,    setDelId]    = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [toast,    setToast]    = useState("");

  const fetchDebts = async () => {
    try {
      // Backend: GET /api/loans/{userId}  →  { loans: [...], totalLoans }
      const res = await api.get(`/loans/${userId}`);
      setDebts(res.data?.loans ?? []);
    } catch {
      setError("Failed to load debts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDebts(); }, [userId]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const startEdit = (debt) => {
    setEditId(debt.id);
    setEditForm({ ...debt });
  };

  const handleEditChange = (e) =>
    setEditForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const saveEdit = async () => {
    setSaving(true);
    try {
      // Backend: PUT /api/loans/{loanId}
      await api.put(`/loans/${editId}`, {
        debtName:       editForm.debtName,
        principalAmount: parseFloat(editForm.principalAmount),
        interestRate:   parseFloat(editForm.interestRate),
        loanDuration:   parseInt(editForm.loanDuration),
        minimumPayment: parseFloat(editForm.minimumPayment),
        loanType:       editForm.loanType,
      });
      setEditId(null);
      await fetchDebts();
      showToast("Debt updated successfully.");
    } catch {
      setError("Failed to update debt.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      // Backend: DELETE /api/loans/{loanId}
      await api.delete(`/loans/${delId}`);
      setDelId(null);
      await fetchDebts();
      showToast("Debt deleted.");
    } catch {
      setError("Failed to delete debt.");
    }
  };

  if (loading) return <Loader />;

  return (
    <div style={s.page}>
      {toast && (
        <div style={s.toast}>
          <CheckCircle2 size={15} color="#34d399" />{toast}
        </div>
      )}

      <div style={s.headerRow}>
        <div>
          <h1 style={s.title}>Manage Debts</h1>
          <p style={s.subtitle}>{debts.length} debt{debts.length !== 1 ? "s" : ""} on record</p>
        </div>
        <Link to="/dashboard/add-debt" style={s.addBtn}>+ Add Debt</Link>
      </div>

      {error && (
        <div style={s.errorBanner}>
          <AlertCircle size={15} style={{ flexShrink: 0 }} /><span>{error}</span>
        </div>
      )}

      {debts.length === 0 ? (
        <div style={s.empty}>
          <p style={s.emptyText}>No debts yet.</p>
          <Link to="/dashboard/add-debt" style={s.addBtn}>+ Add Your First Debt</Link>
        </div>
      ) : (
        <div style={s.list}>
          {debts.map((debt) =>
            editId === debt.id ? (
              <div key={debt.id} style={{ ...s.card, border: "1px solid #7c3aed50" }}>
                <p style={s.editHeading}>Editing: {debt.debtName}</p>
                <div style={s.editGrid}>
                  {[
                    { name: "debtName",        label: "Debt Name",         type: "text"   },
                    { name: "principalAmount",  label: "Principal (₹)",     type: "number" },
                    { name: "interestRate",     label: "Interest Rate (%)", type: "number" },
                    { name: "loanDuration",     label: "Duration (months)", type: "number" },
                    { name: "minimumPayment",   label: "Min Payment (₹)",   type: "number" },
                  ].map((f) => (
                    <div key={f.name} style={s.fieldGroup}>
                      <label style={s.label}>{f.label}</label>
                      <input name={f.name} type={f.type} value={editForm[f.name] ?? ""}
                        onChange={handleEditChange} style={s.input}
                        onFocus={(e) => (e.target.style.borderColor = "#7c3aed")}
                        onBlur={(e)  => (e.target.style.borderColor = "#2a2a4a")} />
                    </div>
                  ))}
                  <div style={s.fieldGroup}>
                    <label style={s.label}>Loan Type</label>
                    <select name="loanType" value={editForm.loanType ?? "Personal"}
                      onChange={handleEditChange} style={s.select}>
                      {LOAN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div style={s.editActions}>
                  <button onClick={saveEdit} style={s.saveBtn} disabled={saving}>
                    {saving ? <span style={s.spinner} /> : <><Save size={14} style={{ marginRight: 6 }} />Save</>}
                  </button>
                  <button onClick={() => setEditId(null)} style={s.cancelBtn}>
                    <X size={14} style={{ marginRight: 6 }} />Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div key={debt.id} style={s.card}>
                <div style={s.cardTop}>
                  <div>
                    <h3 style={s.debtName}>{debt.debtName}</h3>
                    <span style={s.debtType}>{debt.loanType}</span>
                  </div>
                  <div style={s.actions}>
                    <button onClick={() => startEdit(debt)} style={s.editBtn} title="Edit">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => setDelId(debt.id)} style={s.deleteBtn} title="Delete">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <div style={s.metaGrid}>
                  {[
                    { label: "Principal",   value: `₹${Number(debt.principalAmount).toLocaleString("en-IN")}` },
                    { label: "Rate",        value: `${debt.interestRate}% p.a.` },
                    { label: "Duration",    value: `${debt.loanDuration} months` },
                    { label: "Min Payment", value: `₹${Number(debt.minimumPayment).toLocaleString("en-IN")}` },
                    { label: "Due Date",    value: debt.paymentDueDate ? new Date(debt.paymentDueDate).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}) : "—" },
                  ].map((m) => (
                    <div key={m.label} style={s.meta}>
                      <span style={s.metaLabel}>{m.label}</span>
                      <span style={s.metaValue}>{m.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      )}

      {delId && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={s.modalIcon}><Trash2 size={28} color="#ef4444" /></div>
            <h3 style={s.modalTitle}>Delete this debt?</h3>
            <p style={s.modalSub}>This action cannot be undone.</p>
            <div style={s.modalActions}>
              <button onClick={confirmDelete} style={s.modalDelete}>Yes, Delete</button>
              <button onClick={() => setDelId(null)} style={s.modalCancel}>Cancel</button>
            </div>
          </div>
        </div>
      )}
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
  page:        { display: "flex", flexDirection: "column", gap: 20 },
  toast:       { position: "fixed", bottom: 28, right: 28, background: "rgba(13,13,36,0.97)", border: "1px solid #34d39930", borderRadius: 10, padding: "12px 20px", fontSize: 13, color: "#34d399", display: "flex", alignItems: "center", gap: 10, zIndex: 999, backdropFilter: "blur(12px)" },
  headerRow:   { display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 },
  title:       { fontSize: "clamp(1.4rem,2.5vw,1.9rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 4, letterSpacing: "-0.02em" },
  subtitle:    { fontSize: 13, color: "#5050a0" },
  addBtn:      { display: "inline-flex", alignItems: "center", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", padding: "10px 20px", borderRadius: 10, fontWeight: 700, fontSize: 13, textDecoration: "none", boxShadow: "0 4px 16px #7c3aed40", whiteSpace: "nowrap" },
  errorBanner: { display: "flex", alignItems: "center", gap: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#f87171" },
  empty:       { display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "60px 0", textAlign: "center" },
  emptyText:   { fontSize: 15, color: "#4040a0" },
  list:        { display: "flex", flexDirection: "column", gap: 16 },
  card:        { background: "rgba(13,13,36,0.85)", backdropFilter: "blur(12px)", border: "1px solid #1e1e3a", borderRadius: 16, padding: "22px 24px" },
  cardTop:     { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  debtName:    { fontSize: 16, fontWeight: 700, color: "#e0e0f8", marginBottom: 4 },
  debtType:    { fontSize: 11, color: "#a78bfa", background: "rgba(167,139,250,0.1)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: 6, padding: "2px 8px", fontWeight: 600 },
  actions:     { display: "flex", gap: 8 },
  editBtn:     { background: "rgba(96,165,250,0.1)", border: "1px solid rgba(96,165,250,0.25)", color: "#60a5fa", borderRadius: 8, padding: "7px 10px", cursor: "pointer", display: "flex", alignItems: "center" },
  deleteBtn:   { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", color: "#f87171", borderRadius: 8, padding: "7px 10px", cursor: "pointer", display: "flex", alignItems: "center" },
  metaGrid:    { display: "flex", flexWrap: "wrap", gap: 20 },
  meta:        { display: "flex", flexDirection: "column", gap: 3, minWidth: 100 },
  metaLabel:   { fontSize: 11, color: "#4040a0", textTransform: "uppercase", letterSpacing: "0.06em" },
  metaValue:   { fontSize: 14, fontWeight: 600, color: "#c0c0e0" },
  editHeading: { fontSize: 13, fontWeight: 700, color: "#a78bfa", marginBottom: 16 },
  editGrid:    { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16, marginBottom: 20 },
  fieldGroup:  { display: "flex", flexDirection: "column", gap: 7 },
  label:       { fontSize: 12, fontWeight: 600, color: "#7070a0" },
  input:       { background: "#07071a", border: "1px solid #2a2a4a", borderRadius: 8, padding: "10px 12px", color: "#e0e0f8", fontSize: 13, outline: "none", fontFamily: "inherit", transition: "border-color 0.2s", boxSizing: "border-box", width: "100%" },
  select:      { background: "#07071a", border: "1px solid #2a2a4a", borderRadius: 8, padding: "10px 12px", color: "#e0e0f8", fontSize: 13, outline: "none", fontFamily: "inherit" },
  editActions: { display: "flex", gap: 12 },
  saveBtn:     { display: "flex", alignItems: "center", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", padding: "10px 20px", borderRadius: 8, fontWeight: 700, fontSize: 13, border: "none", cursor: "pointer", fontFamily: "inherit" },
  cancelBtn:   { display: "flex", alignItems: "center", background: "transparent", border: "1px solid #3b3b6b", color: "#a78bfa", padding: "10px 20px", borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: "inherit" },
  spinner:     { width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" },
  modalOverlay:{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", zIndex: 500, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 },
  modal:       { background: "#0d0d24", border: "1px solid #2a2a4a", borderRadius: 18, padding: "36px 32px", maxWidth: 380, width: "100%", textAlign: "center" },
  modalIcon:   { width: 60, height: 60, borderRadius: "50%", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" },
  modalTitle:  { fontSize: 18, fontWeight: 800, color: "#f0f0ff", marginBottom: 10 },
  modalSub:    { fontSize: 13, color: "#5050a0", lineHeight: 1.7, marginBottom: 24 },
  modalActions:{ display: "flex", gap: 12, justifyContent: "center" },
  modalDelete: { background: "linear-gradient(135deg,#ef4444,#dc2626)", color: "#fff", padding: "10px 24px", borderRadius: 8, fontWeight: 700, fontSize: 13, border: "none", cursor: "pointer", fontFamily: "inherit" },
  modalCancel: { background: "transparent", border: "1px solid #3b3b6b", color: "#a78bfa", padding: "10px 24px", borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: "inherit" },
};