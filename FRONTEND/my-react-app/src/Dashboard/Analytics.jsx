// ═══════════════════════════════════════════════════════════
//  Analytics.jsx  — uses POST /strategy/calculate + GET /loans/{userId}
// ═══════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import api from "../axios";

export default function Analytics() {
  const userId = sessionStorage.getItem("userId");
  const [stratData, setStratData] = useState(null);
  const [debts,     setDebts]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");
  const [extra,     setExtra]     = useState(5000);

  useEffect(() => {
    Promise.all([
      // Backend: GET /api/loans/{userId}
      api.get(`/loans/${userId}`),
      // Backend: POST /api/strategy/calculate
      api.post("/strategy/calculate", { userId: Number(userId), extraPayment: 0 }),
    ])
      .then(([loanRes, stratRes]) => {
        setDebts(loanRes.data?.loans ?? []);
        setStratData(stratRes.data);
      })
      .catch(() => setError("Failed to load analytics."))
      .finally(() => setLoading(false));
  }, [userId]);

  // Extra payment simulation (frontend calculation on highest rate loan)
  const simulate = () => {
    if (!debts.length) return null;
    const highestRate = [...debts].sort((a, b) => b.interestRate - a.interestRate)[0];
    const P = highestRate.principalAmount;
    const r = highestRate.interestRate / 12 / 100;
    const minEmi = highestRate.minimumPayment;
    const newEmi = minEmi + Number(extra);
    if (r === 0 || (minEmi - P * r) <= 0) return null;
    const baseMonths   = Math.log(minEmi / (minEmi - P * r)) / Math.log(1 + r);
    const newMonths    = Math.log(newEmi  / (newEmi  - P * r)) / Math.log(1 + r);
    const interestSaved = (minEmi * baseMonths) - (newEmi * newMonths);
    const monthsSaved   = Math.round(baseMonths - newMonths);
    return { interestSaved: Math.max(0, interestSaved), monthsSaved: Math.max(0, monthsSaved) };
  };

  const simResult = simulate();

  const dtiColor = (score) => {
    if (!score) return "#6060a0";
    const s = score.toLowerCase();
    if (s === "excellent") return "#34d399";
    if (s === "good")      return "#60a5fa";
    if (s === "fair")      return "#f59e0b";
    return "#ef4444";
  };

  if (loading) return <Loader />;

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h1 style={s.title}>Analytics</h1>
        <p style={s.subtitle}>Deep insights into your debt repayment performance.</p>
      </div>

      {error && (
        <div style={s.errorBanner}>
          <AlertCircle size={15} style={{ flexShrink: 0 }} /><span>{error}</span>
        </div>
      )}

      {/* DTI + Strategy Comparison */}
      <div style={s.topGrid}>
        <div style={s.card}>
          <h3 style={s.cardTitle}>Financial Health Score</h3>
          {stratData ? (
            <div style={s.healthCenter}>
              <div style={{ ...s.healthCircle, borderColor: dtiColor(stratData.financialHealth) + "80" }}>
                <span style={{ ...s.healthScore, color: dtiColor(stratData.financialHealth) }}>
                  {stratData.financialHealth ?? "—"}
                </span>
                <span style={s.dtiPct}>DTI {stratData.dtiRatio ? `${stratData.dtiRatio}%` : "—"}</span>
              </div>
              <div style={s.dtiScale}>
                {[
                  { label: "Excellent", color: "#34d399", range: "< 20%" },
                  { label: "Good",      color: "#60a5fa", range: "20–36%" },
                  { label: "Fair",      color: "#f59e0b", range: "36–50%" },
                  { label: "Poor",      color: "#ef4444", range: "> 50%" },
                ].map((d) => (
                  <div key={d.label} style={s.dtiRow}>
                    <span style={{ ...s.dot, background: d.color }} />
                    <span style={s.dtiLabel}>{d.label}</span>
                    <span style={s.dtiRange}>{d.range}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p style={s.empty}>Add debts and monthly salary to calculate DTI.</p>
          )}
        </div>

        <div style={s.card}>
          <h3 style={s.cardTitle}>Strategy Comparison</h3>
          {stratData ? (
            <div style={s.stratTable}>
              <div style={s.stratHeader}>
                {["Strategy", "Interest Paid", "Months"].map((h) => (
                  <span key={h} style={s.stratHead}>{h}</span>
                ))}
              </div>
              {[
                { key: "avalanche", label: "Avalanche", color: "#a78bfa" },
                { key: "snowball",  label: "Snowball",  color: "#34d399" },
                { key: "hybrid",    label: "Hybrid",    color: "#f472b6" },
              ].map((st) => {
                const d = stratData?.[st.key];
                return (
                  <div key={st.key} style={s.stratRow}>
                    <span style={{ ...s.stratName, color: st.color }}>{st.label}</span>
                    <span style={s.stratVal}>
                      {d ? `₹${Number(d.totalInterest).toLocaleString("en-IN", { maximumFractionDigits: 0 })}` : "—"}
                    </span>
                    <span style={s.stratVal}>{d ? `${d.monthsToPayoff} mo` : "—"}</span>
                  </div>
                );
              })}
              {stratData.optimalStrategy && (
                <div style={{ marginTop: 12, fontSize: 12, color: "#34d399", fontWeight: 600 }}>
                  ✓ Optimal: {stratData.optimalStrategy}
                </div>
              )}
            </div>
          ) : (
            <p style={s.empty}>No strategy data available yet.</p>
          )}
        </div>
      </div>

      {/* Debt breakdown bars */}
      {debts.length > 0 && (
        <div style={s.card}>
          <h3 style={s.cardTitle}>Debt Breakdown</h3>
          <div style={s.barList}>
            {debts.map((d, i) => {
              const total = debts.reduce((sum, x) => sum + (x.principalAmount ?? 0), 0);
              const pct   = total > 0 ? (d.principalAmount / total) * 100 : 0;
              const colors = ["#a78bfa", "#34d399", "#f472b6", "#60a5fa", "#fbbf24", "#f87171"];
              const color  = colors[i % colors.length];
              return (
                <div key={d.id} style={s.barItem}>
                  <div style={s.barLabelRow}>
                    <span style={s.barName}>{d.debtName}</span>
                    <span style={{ ...s.barPct, color }}>
                      {pct.toFixed(1)}% · ₹{Number(d.principalAmount).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div style={s.barTrack}>
                    <div style={{ ...s.barFill, width: `${pct}%`, background: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Extra Payment Simulator */}
      <div style={s.card}>
        <h3 style={s.cardTitle}>Extra Payment Simulator</h3>
        <p style={s.simNote}>
          See how paying extra each month reduces your interest and loan duration.
          Applied to your highest interest rate debt.
        </p>
        <div style={s.simRow}>
          <div style={s.simSlider}>
            <label style={s.label}>
              Extra Monthly Payment: <span style={{ color: "#a78bfa" }}>₹{Number(extra).toLocaleString("en-IN")}</span>
            </label>
            <input
              type="range" min="1000" max="50000" step="1000"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              style={s.slider}
            />
            <div style={s.sliderTicks}>
              {["₹1K", "₹10K", "₹20K", "₹30K", "₹40K", "₹50K"].map((t) => (
                <span key={t} style={s.tick}>{t}</span>
              ))}
            </div>
          </div>
          <div style={s.simResults}>
            <div style={s.simCard}>
              <span style={s.simLabel}>Interest Saved</span>
              <span style={{ ...s.simValue, color: "#34d399" }}>
                {simResult
                  ? `₹${Number(simResult.interestSaved).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`
                  : "Add debts first"}
              </span>
            </div>
            <div style={s.simCard}>
              <span style={s.simLabel}>Months Saved</span>
              <span style={{ ...s.simValue, color: "#a78bfa" }}>
                {simResult ? `${simResult.monthsSaved} months` : "—"}
              </span>
            </div>
          </div>
        </div>
      </div>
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
  header:      { marginBottom: 4 },
  title:       { fontSize: "clamp(1.4rem,2.5vw,1.9rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 6, letterSpacing: "-0.02em" },
  subtitle:    { fontSize: 14, color: "#5050a0" },
  errorBanner: { display: "flex", alignItems: "center", gap: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#f87171" },
  topGrid:     { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 20 },
  card:        { background: "rgba(13,13,36,0.85)", backdropFilter: "blur(12px)", border: "1px solid #1e1e3a", borderRadius: 16, padding: "24px" },
  cardTitle:   { fontSize: 15, fontWeight: 700, color: "#d0d0f0", marginBottom: 20 },
  empty:       { fontSize: 14, color: "#4040a0", lineHeight: 1.6 },
  healthCenter:{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 },
  healthCircle:{ width: 110, height: 110, borderRadius: "50%", border: "3px solid", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 },
  healthScore: { fontSize: 22, fontWeight: 800 },
  dtiPct:      { fontSize: 11, color: "#5050a0" },
  dtiScale:    { display: "flex", flexDirection: "column", gap: 8, width: "100%" },
  dtiRow:      { display: "flex", alignItems: "center", gap: 10 },
  dot:         { width: 8, height: 8, borderRadius: "50%", flexShrink: 0 },
  dtiLabel:    { fontSize: 13, color: "#8080b0", flex: 1 },
  dtiRange:    { fontSize: 12, color: "#4040a0" },
  stratTable:  { display: "flex", flexDirection: "column", gap: 2 },
  stratHeader: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", padding: "8px 0", borderBottom: "1px solid #1e1e3a", gap: 8 },
  stratHead:   { fontSize: 11, color: "#4040a0", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" },
  stratRow:    { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", padding: "12px 0", borderBottom: "1px solid #0f0f20", gap: 8, alignItems: "center" },
  stratName:   { fontSize: 14, fontWeight: 700 },
  stratVal:    { fontSize: 13, color: "#8080a0" },
  barList:     { display: "flex", flexDirection: "column", gap: 16 },
  barItem:     { display: "flex", flexDirection: "column", gap: 8 },
  barLabelRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  barName:     { fontSize: 13, fontWeight: 600, color: "#c0c0e0" },
  barPct:      { fontSize: 12, fontWeight: 600 },
  barTrack:    { height: 6, background: "#1e1e3a", borderRadius: 4, overflow: "hidden" },
  barFill:     { height: "100%", borderRadius: 4, transition: "width 0.8s ease" },
  simNote:     { fontSize: 13, color: "#5050a0", marginBottom: 20, lineHeight: 1.6 },
  simRow:      { display: "flex", flexDirection: "column", gap: 24 },
  simSlider:   { display: "flex", flexDirection: "column", gap: 10 },
  label:       { fontSize: 13, fontWeight: 600, color: "#9090b8" },
  slider:      { width: "100%", accentColor: "#7c3aed", cursor: "pointer", height: 4 },
  sliderTicks: { display: "flex", justifyContent: "space-between" },
  tick:        { fontSize: 10, color: "#3030a0" },
  simResults:  { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  simCard:     { background: "rgba(255,255,255,0.04)", border: "1px solid #2a2a4a", borderRadius: 12, padding: "18px", display: "flex", flexDirection: "column", gap: 8 },
  simLabel:    { fontSize: 12, color: "#5050a0", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 },
  simValue:    { fontSize: 22, fontWeight: 800 },
};