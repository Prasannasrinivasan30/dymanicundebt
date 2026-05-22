import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  TrendingDown, CreditCard, Calendar, ArrowRight,
  Wallet, Target, Zap, BarChart3, Bell, PlusCircle,
  CheckCircle2, TrendingUp,
} from "lucide-react";
import api from "../axios";

const fmt = (n) => n ? `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })}` : "—";
const fmtN = (n) => n ? `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })}` : null;

const QUICK_ACTIONS = [
  { to: "/dashboard/add-debt", icon: <PlusCircle size={20} />, label: "Add New Debt", color: "#a78bfa", bg: "rgba(167,139,250,0.12)" },
  { to: "/dashboard/strategy", icon: <TrendingUp size={20} />, label: "View Strategy", color: "#34d399", bg: "rgba(52,211,153,0.12)" },
  { to: "/dashboard/analytics", icon: <BarChart3 size={20} />, label: "Analytics", color: "#60a5fa", bg: "rgba(96,165,250,0.12)" },
  { to: "/dashboard/notifications", icon: <Bell size={20} />, label: "Notifications", color: "#f472b6", bg: "rgba(244,114,182,0.12)" },
  { to: "/dashboard/manage-debts", icon: <CreditCard size={20} />, label: "Manage Debts", color: "#fbbf24", bg: "rgba(251,191,36,0.12)" },
];

export default function UserDashboard() {
  const name = sessionStorage.getItem("name") || "User";
  const userId = sessionStorage.getItem("userId");

  const [stratData, setStratData] = useState(null);
  const [debts, setDebts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAll = async () => {
      // Guard: if userId is missing/undefined, don't call API
      if (!userId || userId === "undefined") {
        setError("Session expired. Please log in again.");
        setLoading(false);
        return;
      }
      try {
        const debtRes = await api.get(`/loans/${userId}`);
        const loans = debtRes.data?.loans ?? [];
        setDebts(loans);

        if (loans.length > 0) {
          const stratRes = await api.post("/strategy/calculate", {
            userId: Number(userId),
            extraPayment: 0,
          });
          setStratData(stratRes.data);
        }
      } catch {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [userId]);

  /* ── Derived values ── */
  const totalDebt = debts.reduce((s, d) => s + (d.principalAmount ?? 0), 0);
  const totalEMI = stratData?.totalEMI ?? 0;
  const dtiRatio = stratData?.dtiRatio ?? null;
  const healthScore = stratData?.financialHealth ?? null;
  const optimalKey = stratData?.optimalStrategy?.toLowerCase();
  const optimalData = stratData?.[optimalKey];
  const optimalMonths = optimalData?.monthsToPayoff ?? null;

  /*
    Interest Saved = what you'd pay WITHOUT any extra strategy
    vs what you pay WITH the optimal strategy.
    totalNormalInterest = sum of standard EMI interest for each loan's full duration
    optimalInterest     = what the algorithm actually costs
  */
  const normalInterest = stratData?.totalNormalInterest ?? 0;
  const optimalInterest = optimalData?.totalInterest ?? 0;
  // Use Math.max to avoid showing negative (rounding edge cases)
  const interestSaved = normalInterest > 0 && optimalInterest > 0
    ? Math.max(0, normalInterest - optimalInterest)
    : 0;

  const dtiColor = (score) => {
    if (!score) return "#6060a0";
    const s = score.toLowerCase();
    if (s === "excellent") return "#34d399";
    if (s === "good") return "#60a5fa";
    if (s === "fair") return "#f59e0b";
    return "#ef4444";
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 18) return "Good Afternoon";
    return "Good Evening";
  };

  if (loading) return <LoadingScreen />;

  return (
    <div style={s.page}>

      {/* ══════════════════════════════════════════════
          HERO GREETING BANNER
      ══════════════════════════════════════════════ */}
      <section style={s.heroBanner}>
        {/* Glow */}
        <div style={s.heroGlow} />

        <div style={s.heroLeft}>
          <div style={s.heroTag}>
            <span style={s.heroDot} /> UnDebt Dashboard
          </div>
          <h1 style={s.heroTitle}>
            {getGreeting()},<br />
            <span style={s.heroName}>{name.split(" ")[0]}</span> 👋
          </h1>
          <p style={s.heroSub}>
            {debts.length === 0
              ? "Add your first loan to get your personalized repayment plan."
              : `You have ${debts.length} active loan${debts.length > 1 ? "s" : ""}. ${healthScore
                ? `Your financial health is ${healthScore}.`
                : "Keep tracking your repayments!"
              }`}
          </p>

          {debts.length === 0 ? (
            <Link to="/dashboard/add-debt" style={s.heroBtn}>
              <PlusCircle size={16} /> &nbsp;Add Your First Loan
            </Link>
          ) : (
            <div style={s.heroStats}>
              {[
                { label: "Total Debt", val: fmtN(totalDebt) || "—", color: "#a78bfa" },
                { label: "Monthly EMI", val: fmtN(totalEMI) || "—", color: "#60a5fa" },
                { label: "Optimal Plan", val: optimalMonths ? `${optimalMonths} mo` : "—", color: "#34d399" },
              ].map(stat => (
                <div key={stat.label} style={s.heroStatPill}>
                  <span style={{ ...s.heroStatVal, color: stat.color }}>{stat.val}</span>
                  <span style={s.heroStatLabel}>{stat.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Health badge */}
        {healthScore && (
          <div style={s.heroRight}>
            <div style={{ ...s.healthBadge, borderColor: dtiColor(healthScore) + "60" }}>
              <div style={{ ...s.healthScore, color: dtiColor(healthScore) }}>
                {healthScore}
              </div>
              <div style={s.healthLabel}>Financial Health</div>
              {dtiRatio && (
                <div style={s.healthDti}>DTI: {dtiRatio}%</div>
              )}
              {/* Progress ring simulation */}
              <div style={s.healthRing}>
                {[
                  { l: "Excellent", c: "#34d399", r: "<20%" },
                  { l: "Good", c: "#60a5fa", r: "<36%" },
                  { l: "Fair", c: "#f59e0b", r: "<50%" },
                  { l: "Poor", c: "#ef4444", r: ">50%" },
                ].map(d => (
                  <div key={d.l} style={s.ringRow}>
                    <span style={{ ...s.ringDot, background: d.c }} />
                    <span style={{ ...s.ringLabel, color: d.l.toLowerCase() === healthScore.toLowerCase() ? d.c : "#4040a0", fontWeight: d.l.toLowerCase() === healthScore.toLowerCase() ? 700 : 400 }}>{d.l}</span>
                    <span style={s.ringRange}>{d.r}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {error && (
        <div style={s.errorBanner}><span>{error}</span></div>
      )}

      {/* ══════════════════════════════════════════════
          STAT CARDS ROW
      ══════════════════════════════════════════════ */}
      <div style={s.statGrid}>
        {[
          { label: "Total Debt", value: fmt(totalDebt), icon: <Wallet size={20} />, color: "#a78bfa", sub: `${debts.length} loan${debts.length !== 1 ? "s" : ""}` },
          { label: "Monthly EMI", value: fmt(totalEMI), icon: <Calendar size={20} />, color: "#60a5fa", sub: dtiRatio ? `DTI: ${dtiRatio}%` : "Debt-to-income" },
          { label: "Months to Free", value: optimalMonths ? `${optimalMonths} mo` : "—", icon: <TrendingDown size={20} />, color: "#34d399", sub: optimalData ? `${optimalData.yearsToPayoff}y ${optimalData.remainingMonths}m` : "Add debts" },
          { label: "Interest Saved", value: interestSaved > 0 ? fmt(interestSaved) : "—", icon: <Target size={20} />, color: "#f472b6", sub: optimalKey ? `vs ${optimalKey}` : "Optimal strategy" },
        ].map((st, i) => (
          <div key={i} style={s.statCard}>
            <div style={{ ...s.statIcon, color: st.color, background: st.color + "18" }}>
              {st.icon}
            </div>
            <div style={{ flex: 1 }}>
              <p style={s.statValue}>{st.value}</p>
              <p style={s.statLabel}>{st.label}</p>
              {st.sub && <p style={s.statSub}>{st.sub}</p>}
            </div>
          </div>
        ))}
      </div>

      {/* ══════════════════════════════════════════════
          QUICK ACTIONS
      ══════════════════════════════════════════════ */}
      <div style={s.section}>
        <h2 style={s.sectionTitle}>Quick Actions</h2>
        <div style={s.actionsGrid}>
          {QUICK_ACTIONS.map((a) => (
            <Link key={a.to} to={a.to} style={{ ...s.actionCard, background: a.bg, borderColor: a.color + "30" }}>
              <div style={{ ...s.actionIcon, color: a.color }}>{a.icon}</div>
              <span style={{ ...s.actionLabel, color: a.color }}>{a.label}</span>
              <ArrowRight size={13} color={a.color} style={{ marginLeft: "auto", opacity: 0.6 }} />
            </Link>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════
          STRATEGY COMPARISON PREVIEW
      ══════════════════════════════════════════════ */}
      {stratData && (
        <div style={s.section}>
          <div style={s.sectionTitleRow}>
            <h2 style={s.sectionTitle}>Strategy Comparison</h2>
            <Link to="/dashboard/strategy" style={s.seeAll}>
              Full Analysis <ArrowRight size={13} />
            </Link>
          </div>
          <div style={s.stratGrid}>
            {[
              { key: "snowball", label: "Snowball", color: "#34d399", icon: <Zap size={18} />, tag: "Quick wins" },
              { key: "avalanche", label: "Avalanche", color: "#a78bfa", icon: <TrendingDown size={18} />, tag: "Min interest" },
              { key: "hybrid", label: "Hybrid", color: "#f472b6", icon: <Target size={18} />, tag: "Recommended" },
            ].map((st) => {
              const d = stratData[st.key];
              const isOpt = st.key === optimalKey;
              return (
                <div key={st.key} style={{
                  ...s.stratCard,
                  border: isOpt ? `1px solid ${st.color}50` : "1px solid #1e1e3a",
                  background: isOpt ? `${st.color}0d` : "rgba(13,13,36,0.85)",
                }}>
                  <div style={s.stratHeader}>
                    <div style={{ ...s.stratIcon, color: st.color, background: st.color + "18" }}>
                      {st.icon}
                    </div>
                    <div>
                      <div style={{ ...s.stratName, color: st.color }}>{st.label}</div>
                      <div style={s.stratTag}>{st.tag}</div>
                    </div>
                    {isOpt && (
                      <div style={s.optimalBadge}>
                        <CheckCircle2 size={12} /> Best
                      </div>
                    )}
                  </div>
                  <div style={s.stratStats}>
                    <div style={s.stratStat}>
                      <span style={s.stratStatVal}>
                        {d ? `₹${Number(d.totalInterest).toLocaleString("en-IN", { maximumFractionDigits: 0 })}` : "—"}
                      </span>
                      <span style={s.stratStatLabel}>Total Interest</span>
                    </div>
                    <div style={s.stratStat}>
                      <span style={s.stratStatVal}>{d ? `${d.monthsToPayoff} mo` : "—"}</span>
                      <span style={s.stratStatLabel}>Duration</span>
                    </div>
                  </div>
                  {/* Progress bar relative to worst */}
                  {d && (() => {
                    const max = Math.max(
                      stratData.snowball?.totalInterest || 0,
                      stratData.avalanche?.totalInterest || 0,
                      stratData.hybrid?.totalInterest || 0,
                    );
                    const pct = max > 0 ? Math.round((d.totalInterest / max) * 100) : 50;
                    return (
                      <div style={s.stratBar}>
                        <div style={{ ...s.stratBarFill, width: `${pct}%`, background: st.color }} />
                      </div>
                    );
                  })()}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          RECENT LOANS
      ══════════════════════════════════════════════ */}
      <div style={s.section}>
        <div style={s.sectionTitleRow}>
          <h2 style={s.sectionTitle}>
            {debts.length > 0 ? `Your Loans (${debts.length})` : "Your Loans"}
          </h2>
          {debts.length > 0 && (
            <Link to="/dashboard/manage-debts" style={s.seeAll}>
              Manage <ArrowRight size={13} />
            </Link>
          )}
        </div>

        {debts.length === 0 ? (
          <div style={s.emptyCard}>
            <CreditCard size={38} color="#3030a0" style={{ marginBottom: 14 }} />
            <p style={s.emptyTitle}>No loans yet</p>
            <p style={s.emptyBody}>Add your first loan to get your repayment strategy.</p>
            <Link to="/dashboard/add-debt" style={s.emptyBtn}>
              <PlusCircle size={15} /> &nbsp;Add First Loan
            </Link>
          </div>
        ) : (
          <div style={s.loanList}>
            {debts.slice(0, 5).map((d, i) => {
              const COLORS = ["#a78bfa", "#34d399", "#f472b6", "#60a5fa", "#fbbf24"];
              const color = COLORS[i % COLORS.length];
              const loanSummary = stratData?.loanSummary?.find(l => l.loanId === d.id);
              return (
                <div key={d.id} style={s.loanRow}>
                  <div style={{ ...s.loanColorBar, background: color }} />
                  <div style={s.loanInfo}>
                    <div style={s.loanName}>{d.debtName}</div>
                    <div style={s.loanType}>{d.loanType ?? "Loan"}</div>
                  </div>
                  <div style={s.loanAmounts}>
                    <span style={{ ...s.loanPrincipal, color }}>
                      {fmt(d.principalAmount)}
                    </span>
                    <span style={s.loanRate}>{d.interestRate}% p.a.</span>
                  </div>
                  <div style={s.loanRightCol}>
                    <span style={s.loanEMI}>
                      {loanSummary ? fmt(loanSummary.emi) : fmt(d.minimumPayment)} /mo
                    </span>
                    {d.paymentDueDate && (
                      <span style={s.loanDue}>Due: Day {d.paymentDueDate}</span>
                    )}
                  </div>
                </div>
              );
            })}
            {debts.length > 5 && (
              <Link to="/dashboard/manage-debts" style={s.viewMoreBtn}>
                View all {debts.length} loans <ArrowRight size={13} />
              </Link>
            )}
          </div>
        )}
      </div>

    </div>
  );
}

function LoadingScreen() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 40, height: 40, border: "3px solid #2a2a4a", borderTop: "3px solid #a78bfa", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
        <p style={{ color: "#5050a0", fontSize: 14 }}>Loading your dashboard…</p>
      </div>
    </div>
  );
}

const s = {
  page: { display: "flex", flexDirection: "column", gap: 24 },
  errorBanner: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#f87171" },

  /* ── Hero Banner ── */
  heroBanner: {
    position: "relative", overflow: "hidden",
    background: "linear-gradient(135deg,rgba(124,58,237,0.18) 0%,rgba(13,13,36,0.95) 60%)",
    border: "1px solid rgba(124,58,237,0.2)",
    borderRadius: 20, padding: "36px 36px 32px",
    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
    gap: 24, flexWrap: "wrap",
  },
  heroGlow: {
    position: "absolute", top: -40, left: -40,
    width: 300, height: 300, borderRadius: "50%",
    background: "radial-gradient(circle,rgba(124,58,237,0.25) 0%,transparent 70%)",
    pointerEvents: "none",
  },
  heroLeft: { flex: 1, minWidth: 260, position: "relative", zIndex: 1 },
  heroTag: { display: "inline-flex", alignItems: "center", gap: 7, background: "rgba(167,139,250,0.12)", border: "1px solid rgba(167,139,250,0.25)", borderRadius: 100, padding: "4px 12px", fontSize: 11, color: "#a78bfa", fontWeight: 600, marginBottom: 16 },
  heroDot: { width: 6, height: 6, borderRadius: "50%", background: "#a78bfa", display: "inline-block", animation: "pulse 2s infinite" },
  heroTitle: { fontSize: "clamp(1.6rem,3vw,2.4rem)", fontWeight: 800, color: "#f0f0ff", lineHeight: 1.15, marginBottom: 12, letterSpacing: "-0.025em" },
  heroName: { background: "linear-gradient(135deg,#a78bfa,#60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  heroSub: { fontSize: 14, color: "#8080a0", lineHeight: 1.7, marginBottom: 24, maxWidth: 480 },
  heroBtn: { display: "inline-flex", alignItems: "center", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", padding: "11px 22px", borderRadius: 10, fontWeight: 700, fontSize: 13, textDecoration: "none", boxShadow: "0 4px 20px #7c3aed40" },
  heroStats: { display: "flex", gap: 16, flexWrap: "wrap" },
  heroStatPill: { background: "rgba(13,13,36,0.7)", border: "1px solid #2a2a4a", borderRadius: 12, padding: "10px 16px", display: "flex", flexDirection: "column", gap: 3 },
  heroStatVal: { fontSize: 18, fontWeight: 800 },
  heroStatLabel: { fontSize: 11, color: "#5050a0" },

  /* Health badge */
  heroRight: { flexShrink: 0 },
  healthBadge: { background: "rgba(13,13,36,0.85)", backdropFilter: "blur(12px)", border: "3px solid", borderRadius: 18, padding: "20px 22px", textAlign: "center", minWidth: 160 },
  healthScore: { fontSize: 28, fontWeight: 800, marginBottom: 4 },
  healthLabel: { fontSize: 12, color: "#5050a0", marginBottom: 2 },
  healthDti: { fontSize: 11, color: "#3030a0", marginBottom: 14 },
  healthRing: { display: "flex", flexDirection: "column", gap: 6 },
  ringRow: { display: "flex", alignItems: "center", gap: 8 },
  ringDot: { width: 7, height: 7, borderRadius: "50%", flexShrink: 0 },
  ringLabel: { fontSize: 12, flex: 1, textAlign: "left" },
  ringRange: { fontSize: 11, color: "#3030a0" },

  /* Stat cards */
  statGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 },
  statCard: { background: "rgba(13,13,36,0.85)", backdropFilter: "blur(12px)", border: "1px solid #1e1e3a", borderRadius: 16, padding: "18px 20px", display: "flex", alignItems: "flex-start", gap: 14 },
  statIcon: { width: 44, height: 44, borderRadius: 11, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 },
  statValue: { fontSize: 20, fontWeight: 800, color: "#f0f0ff", marginBottom: 2 },
  statLabel: { fontSize: 12, color: "#5050a0", marginBottom: 2 },
  statSub: { fontSize: 11, color: "#3030a0" },

  /* Sections */
  section: { display: "flex", flexDirection: "column", gap: 14 },
  sectionTitle: { fontSize: 15, fontWeight: 700, color: "#d0d0f0" },
  sectionTitleRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  seeAll: { fontSize: 12, color: "#a78bfa", textDecoration: "none", display: "flex", alignItems: "center", gap: 4, fontWeight: 600 },

  /* Quick actions */
  actionsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10 },
  actionCard: { display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderRadius: 14, border: "1px solid", textDecoration: "none", transition: "opacity 0.2s" },
  actionIcon: { flexShrink: 0 },
  actionLabel: { fontSize: 13, fontWeight: 600, flex: 1 },

  /* Strategy cards */
  stratGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 },
  stratCard: { backdropFilter: "blur(12px)", borderRadius: 16, padding: "20px" },
  stratHeader: { display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" },
  stratIcon: { width: 38, height: 38, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  stratName: { fontSize: 15, fontWeight: 700 },
  stratTag: { fontSize: 11, color: "#5050a0" },
  optimalBadge: { display: "flex", alignItems: "center", gap: 4, marginLeft: "auto", background: "rgba(52,211,153,0.15)", border: "1px solid rgba(52,211,153,0.3)", color: "#34d399", fontSize: 11, fontWeight: 700, borderRadius: 100, padding: "3px 8px" },
  stratStats: { display: "flex", gap: 16, marginBottom: 12 },
  stratStat: { display: "flex", flexDirection: "column", gap: 3 },
  stratStatVal: { fontSize: 15, fontWeight: 700, color: "#e0e0f8" },
  stratStatLabel: { fontSize: 11, color: "#5050a0" },
  stratBar: { height: 4, background: "#1e1e3a", borderRadius: 2, overflow: "hidden" },
  stratBarFill: { height: "100%", borderRadius: 2, transition: "width 0.8s ease" },

  /* Loans */
  loanList: { display: "flex", flexDirection: "column", gap: 0, background: "rgba(13,13,36,0.85)", backdropFilter: "blur(12px)", border: "1px solid #1e1e3a", borderRadius: 16, overflow: "hidden" },
  loanRow: { display: "flex", alignItems: "center", gap: 14, padding: "15px 18px", borderBottom: "1px solid #1a1a30", transition: "background 0.15s" },
  loanColorBar: { width: 3, height: 36, borderRadius: 2, flexShrink: 0 },
  loanInfo: { flex: 1, minWidth: 0 },
  loanName: { fontSize: 14, fontWeight: 600, color: "#d0d0f0", marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  loanType: { fontSize: 11, color: "#4040a0", textTransform: "capitalize" },
  loanAmounts: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3 },
  loanPrincipal: { fontSize: 14, fontWeight: 700 },
  loanRate: { fontSize: 11, color: "#4040a0" },
  loanRightCol: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3, minWidth: 80 },
  loanEMI: { fontSize: 13, fontWeight: 600, color: "#8080b0" },
  loanDue: { fontSize: 11, color: "#f59e0b" },
  viewMoreBtn: { display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "12px", fontSize: 13, color: "#a78bfa", textDecoration: "none", fontWeight: 600 },

  emptyCard: { background: "rgba(13,13,36,0.85)", backdropFilter: "blur(12px)", border: "1px solid #1e1e3a", borderRadius: 16, padding: "48px 24px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" },
  emptyTitle: { fontSize: 18, fontWeight: 700, color: "#4040a0", marginBottom: 8 },
  emptyBody: { fontSize: 14, color: "#3030a0", lineHeight: 1.6, marginBottom: 24 },
  emptyBtn: { display: "inline-flex", alignItems: "center", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", padding: "11px 22px", borderRadius: 10, fontWeight: 700, fontSize: 13, textDecoration: "none", boxShadow: "0 4px 16px #7c3aed40" },
};
