import { useEffect, useState } from "react";
import {
  TrendingDown, Zap, ShieldCheck, AlertCircle,
  ChevronDown, ChevronUp, Wallet, Calendar, BarChart3,
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
} from "recharts";
import api from "../axios";

const STRAT_META = {
  SNOWBALL:  { label: "Snowball",  color: "#34d399", icon: <Zap          size={20}/>, tagline: "Small Balance First (Ascending)" },
  AVALANCHE: { label: "Avalanche", color: "#a78bfa", icon: <TrendingDown size={20}/>, tagline: "High Interest First (Descending)" },
  HYBRID:    { label: "Hybrid",    color: "#f472b6", icon: <ShieldCheck  size={20}/>, tagline: "Dynamic DP Optimized"          },
};

const fmt = (n, dec = 0) =>
  "₹" + Number(n ?? 0).toLocaleString("en-IN", { maximumFractionDigits: dec });

/* Format a LocalDate value from backend — could be array [y,m,d] or ISO string */
const fmtDue = (val) => {
  if (!val || val === "null") return "—";
  try {
    let d;
    if (Array.isArray(val)) { d = new Date(val[0], val[1] - 1, val[2]); }
    else { d = new Date(val); }
    return d.toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
  } catch { return String(val); }
};

/* Compute the actual payment due date for a given schedule month.
   Base due date + (scheduleMonth - 1) months forward. */
const computeDue = (baseDue, scheduleMonth) => {
  if (!baseDue || baseDue === "null") return "—";
  try {
    let base;
    if (Array.isArray(baseDue)) { base = new Date(baseDue[0], baseDue[1] - 1, baseDue[2]); }
    else { base = new Date(baseDue); }
    const due = new Date(base);
    due.setMonth(due.getMonth() + (scheduleMonth - 1));
    return due.toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
  } catch { return fmtDue(baseDue); }
};

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"rgba(13,13,36,0.97)", border:"1px solid #2a2a4a", borderRadius:10, padding:"10px 14px", fontSize:12 }}>
      <p style={{ color:"#a0a0c0", marginBottom:6, fontWeight:700 }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color, margin:"2px 0" }}>
          {p.name}: {typeof p.value === "number" && p.value > 1000 ? fmt(p.value) : p.value}
        </p>
      ))}
    </div>
  );
};

export default function Strategy() {
  const userId = sessionStorage.getItem("userId");
  const [data,      setData]      = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");
  const [activeTab, setActiveTab] = useState("AVALANCHE");
  const [expanded,  setExpanded]  = useState(false);
  const [hybridPref, setHybridPref] = useState("time"); // 'time' or 'amount'
  const [showHybridModal, setShowHybridModal] = useState(false);

useEffect(() => {
  if (!userId || userId === "undefined") {
    setError("Session expired. Please log in again.");
    setLoading(false);
    return;
  }
  setLoading(true);
  api.post("/strategy/calculate", {
    userId: Number(userId),
    extraPayment: 0,
    hybridPreference: hybridPref
  })
    .then((r) => setData(r.data))
    .catch(() => setError("Failed to load strategy data. Make sure you have debts added."))
    .finally(() => setLoading(false));
}, [userId, hybridPref]);

  if (loading) return <Loader />;
  if (!data || error) return (
    <div style={s.page}>
      <h1 style={s.title}>Repayment Strategies</h1>
      {error && <div style={s.errorBanner}><AlertCircle size={15}/><span>{error}</span></div>}
      <div style={{ textAlign:"center", padding:"60px 0", color:"#4040a0", fontSize:15 }}>No strategy data yet. Add your debts first.</div>
    </div>
  );

  const { snowball, avalanche, hybrid, optimalStrategy, loanSummary, totalEMI,
    totalPrincipal, totalNormalInterest, dtiRatio, financialHealth, healthScore,
    earlyPayoffImpact, monthlySalary } = data;

  const stratMap       = { SNOWBALL: snowball, AVALANCHE: avalanche, HYBRID: hybrid };
  const activeMeta     = STRAT_META[activeTab];
  const activeStrat    = stratMap[activeTab];
  const optimalInterest = stratMap[optimalStrategy]?.totalInterest ?? 0;

  /* Build due date lookup from schedule */
  const dueDateByLoan = {};
  (activeStrat?.schedule ?? []).forEach((row) => {
    if (row.paymentDueDate && !dueDateByLoan[row.loanName])
      dueDateByLoan[row.loanName] = row.paymentDueDate;
  });

  /* Balance progress chart data */
  const buildBalanceProgress = (strat) => {
    if (!strat?.schedule?.length) return [];
    const byMonth = {};
    strat.schedule.forEach((row) => {
      if (!byMonth[row.month]) byMonth[row.month] = { month: `M${row.month}` };
      byMonth[row.month][row.loanName] = row.remainingBalance;
    });
    const rows = Object.values(byMonth).sort((a, b) => parseInt(a.month.slice(1)) - parseInt(b.month.slice(1)));
    rows.forEach((r) => {
      const keys = Object.keys(r).filter((k) => k !== "month");
      r["Total Balance"] = keys.reduce((sum, k) => sum + (r[k] ?? 0), 0);
    });
    if (loanSummary) {
      const m0 = { month: "M0", "Total Balance": totalPrincipal };
      loanSummary.forEach((l) => { m0[l.debtName] = l.principal; });
      rows.unshift(m0);
    }
    return rows;
  };

  const balanceData = buildBalanceProgress(activeStrat);
  const loanNames   = loanSummary?.map((l) => l.debtName) ?? [];
  const lineColors  = ["#a78bfa", "#34d399", "#f472b6", "#60a5fa", "#fbbf24"];

  const compareData = [
    { name: "Snowball",  interest: snowball?.totalInterest  ?? 0, months: snowball?.monthsToPayoff  ?? 0 },
    { name: "Avalanche", interest: avalanche?.totalInterest ?? 0, months: avalanche?.monthsToPayoff ?? 0 },
    { name: "Hybrid",    interest: hybrid?.totalInterest    ?? 0, months: hybrid?.monthsToPayoff    ?? 0 },
  ];

  const earlyData = (earlyPayoffImpact ?? []).map((e) => ({
    extra: e.extraPayment === 0 ? "Current" : `+₹${(e.extraPayment/1000).toFixed(0)}K`,
    months: e.months, interest: e.totalInterest,
  }));

  const dtiColor = financialHealth === "Excellent" ? "#34d399" : financialHealth === "Good" ? "#60a5fa" : financialHealth === "Fair" ? "#f59e0b" : "#ef4444";
  const scheduleRows = activeStrat?.schedule ?? [];
  const shownRows    = expanded ? scheduleRows : scheduleRows.slice(0, 13);

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h1 style={s.title}>Debt Repayment Strategy</h1>
        <p style={s.subtitle}>Compare all three methods and get your personalised optimal plan</p>
      </div>

      {/* Stat cards */}
      <div style={s.statGrid}>
        {[
          { label:"Total Debt",        value: fmt(totalPrincipal),      color:"#a78bfa", icon:<Wallet      size={20}/> },
          { label:"Monthly EMI",       value: fmt(totalEMI),            color:"#60a5fa", icon:<Calendar    size={20}/> },
          { label:"Min. Payment Int.", value: fmt(totalNormalInterest), color:"#f59e0b", icon:<BarChart3   size={20}/> },
          { label:"Financial Health",  value: financialHealth ?? "—",   color: dtiColor, icon:<ShieldCheck size={20}/> },
        ].map((c) => (
          <div key={c.label} style={s.statCard}>
            <div style={{ ...s.statIcon, color:c.color, background:c.color+"18" }}>{c.icon}</div>
            <div><p style={{ ...s.statValue, color:c.color }}>{c.value}</p><p style={s.statLabel}>{c.label}</p></div>
          </div>
        ))}
      </div>

      {/* Strategy comparison cards */}
      <div style={s.compareGrid}>
        {Object.entries(STRAT_META).map(([key, meta]) => {
          const d = stratMap[key];
          const isOptimal = key === optimalStrategy;
          const isActive  = key === activeTab;
          const extraCost = isOptimal ? 0 : Math.max(0, (d?.totalInterest ?? 0) - optimalInterest);
          return (
            <div key={key} onClick={() => {
              if (key === "HYBRID") setShowHybridModal(true);
              setActiveTab(key);
            }} style={{
              ...s.compareCard, cursor:"pointer", position:"relative",
              border: isActive ? `2px solid ${meta.color}` : "1px solid #1e1e3a",
            }}>
              {isOptimal && (
                <div style={{ position:"absolute", top:12, right:12, fontSize:10, fontWeight:700,
                  padding:"2px 10px", borderRadius:20, background:meta.color+"22", color:meta.color }}>
                  ★ Optimal
                </div>
              )}
              <div style={{ ...s.compIcon, color:meta.color, background:meta.color+"18" }}>{meta.icon}</div>
              <div style={{ fontSize:10, fontWeight:700, letterSpacing:"0.08em", textTransform:"uppercase", color:meta.color, marginBottom:6 }}>{meta.tagline}</div>
              <h3 style={s.compTitle}>{meta.label} Method</h3>
              {d ? (
                <>
                  <Stat label="Time to Debt-Free"  value={`${d.yearsToPayoff}y ${d.remainingMonths}m`} color={meta.color} />
                  <Stat label="Total Interest Paid" value={fmt(d.totalInterest)}                       color={meta.color} />
                  {isOptimal
                    ? <Stat label="Best Choice ✓"   value="Lowest total interest"                      color="#34d399" />
                    : <Stat label="Extra vs Optimal" value={`+${fmt(extraCost)} more`}                 color="#f59e0b" />}
                </>
              ) : <p style={{ fontSize:13, color:"#4040a0", marginTop:12 }}>No data</p>}
            </div>
          );
        })}
      </div>

      {/* Bar Charts */}
      <div style={s.card}>
        <h3 style={s.cardTitle}>Strategy Comparison</h3>
        <p style={s.cardSub}>Total interest paid and months to debt-free across all three strategies</p>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24, marginTop:20 }}>
          <div>
            <p style={s.chartLabel}>Total Interest Paid (₹)</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={compareData} margin={{ top:5, right:5, left:5, bottom:5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e3a" />
                <XAxis dataKey="name" tick={{ fill:"#6060a0", fontSize:12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:"#6060a0", fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={(v) => v>=1000?`₹${(v/1000).toFixed(0)}K`:`₹${v}`} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="interest" name="Interest (₹)" radius={[6,6,0,0]}>
                  {compareData.map((_, i) => <Cell key={i} fill={["#34d399","#a78bfa","#f472b6"][i]} opacity={0.85} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div>
            <p style={s.chartLabel}>Months to Debt-Free</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={compareData} margin={{ top:5, right:5, left:5, bottom:5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e3a" />
                <XAxis dataKey="name" tick={{ fill:"#6060a0", fontSize:12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:"#6060a0", fontSize:11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="months" name="Months" radius={[6,6,0,0]}>
                  {compareData.map((_, i) => <Cell key={i} fill={["#34d399","#a78bfa","#f472b6"][i]} opacity={0.85} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Balance Progress */}
      {balanceData.length > 1 && (
        <div style={s.card}>
          <h3 style={s.cardTitle}>Balance Progress — <span style={{ color:activeMeta.color }}>{activeMeta.label}</span></h3>
          <p style={s.cardSub}>Watch your debt shrink month by month under the selected strategy</p>
          <ResponsiveContainer width="100%" height={260} style={{ marginTop:16 }}>
            <LineChart data={balanceData} margin={{ top:10, right:20, left:10, bottom:20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e3a" />
              <XAxis dataKey="month" tick={{ fill:"#6060a0", fontSize:11 }} axisLine={false} tickLine={false}
                label={{ value:"Months", position:"insideBottom", offset:-10, fill:"#4040a0", fontSize:11 }} />
              <YAxis tick={{ fill:"#6060a0", fontSize:11 }} axisLine={false} tickLine={false}
                tickFormatter={(v) => v>=1000?`₹${(v/1000).toFixed(0)}K`:`₹${v}`}
                label={{ value:"Balance (₹)", angle:-90, position:"insideLeft", fill:"#4040a0", fontSize:11 }} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize:12, color:"#8080b0", paddingTop:8 }} />
              {loanNames.map((name, i) => (
                <Line key={name} type="monotone" dataKey={name} stroke={lineColors[i%lineColors.length]} strokeWidth={2} dot={false} />
              ))}
              <Line type="monotone" dataKey="Total Balance" stroke="#ffffff" strokeWidth={2.5} strokeDasharray="5 5" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Early Payoff Impact */}
      {earlyData.length > 0 && (
        <div style={s.card}>
          <h3 style={s.cardTitle}>Early Payoff Impact</h3>
          <p style={s.cardSub}>See how paying extra each month reduces your loan duration and saves interest</p>
          <ResponsiveContainer width="100%" height={220} style={{ marginTop:16 }}>
            <BarChart data={earlyData} margin={{ top:5, right:20, left:10, bottom:5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e3a" />
              <XAxis dataKey="extra" tick={{ fill:"#6060a0", fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left"  tick={{ fill:"#6060a0", fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill:"#6060a0", fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={(v)=>v>=1000?`₹${(v/1000).toFixed(0)}K`:`₹${v}`} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize:12, color:"#8080b0" }} />
              <Bar yAxisId="left"  dataKey="months"   name="Months to Free" fill="#a78bfa" radius={[4,4,0,0]} opacity={0.85} />
              <Bar yAxisId="right" dataKey="interest" name="Total Interest"  fill="#f472b6" radius={[4,4,0,0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ marginTop:20, overflowX:"auto" }}>
            <table style={s.table}>
              <thead>
                <tr>{["Extra/Month","Months","Total Interest","Interest Saved"].map((h)=><th key={h} style={s.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {(earlyPayoffImpact ?? []).map((row, i) => (
                  <tr key={i} style={{ background: i%2===0?"transparent":"rgba(255,255,255,0.02)" }}>
                    <td style={s.td}>{row.extraPayment===0?"No extra (current)":`+${fmt(row.extraPayment)}/mo`}</td>
                    <td style={{ ...s.td, color:"#a78bfa", fontWeight:700 }}>{row.months} mo</td>
                    <td style={s.td}>{fmt(row.totalInterest)}</td>
                    <td style={{ ...s.td, color:"#34d399", fontWeight:700 }}>{row.interestSaved>0?`-${fmt(row.interestSaved)}`:"—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop:12, padding:"12px 16px", background:"rgba(167,139,250,0.06)", border:"1px solid rgba(167,139,250,0.2)", borderRadius:10, fontSize:13, color:"#6060a0", lineHeight:1.7 }}>
            💡 <strong style={{ color:"#a78bfa" }}>Pro Tip:</strong> Even a small increase in your monthly payment can significantly reduce your loan duration and save money on interest.
          </div>
        </div>
      )}

      {/* Active Strategy Detail */}
      <div style={{ ...s.card, borderColor: activeMeta.color + "50" }}>
        <div style={s.detailHeader}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ ...s.compIcon, color:activeMeta.color, background:activeMeta.color+"18" }}>{activeMeta.icon}</div>
            <div>
              <h2 style={{ fontSize:20, fontWeight:800, color:activeMeta.color, marginBottom:4 }}>{activeMeta.label} Method</h2>
              <p style={{ fontSize:13, color:"#5050a0" }}>
                {activeMeta.tagline}{activeTab===optimalStrategy?" — ★ Optimal for your loan profile":""}
              </p>
              {activeTab === "HYBRID" && (
                <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 10, color: "#8080b0", textTransform: "uppercase", fontWeight: 700 }}>Active Focus:</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#f472b6", background: "#f472b618", padding: "3px 10px", borderRadius: 8 }}>
                    {hybridPref === "time" ? "⏱ Time (Short Tenure)" : "💰 Amount (Lower EMI)"}
                  </span>
                  <button 
                    onClick={() => setShowHybridModal(true)} 
                    style={{ background:"transparent", border:"none", color:"#5050a0", fontSize:11, cursor:"pointer", textDecoration:"underline", padding:0 }}
                  >
                    Modify
                  </button>
                </div>
              )}
            </div>
          </div>
          <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
            {[
              { label:"Time to Debt-Free", value:`${activeStrat?.yearsToPayoff??0}y ${activeStrat?.remainingMonths??0}m` },
              { label:"Total Interest",    value: fmt(activeStrat?.totalInterest) },
              { label:"vs Optimal",        value: activeTab===optimalStrategy ? "Best plan ✓" : `+${fmt(Math.max(0,(activeStrat?.totalInterest??0)-optimalInterest))} more` },
            ].map((p) => (
              <div key={p.label} style={s.pill}>
                <span style={s.pillLabel}>{p.label}</span>
                <span style={{ fontSize:15, fontWeight:800, color: p.label==="vs Optimal"&&activeTab===optimalStrategy?"#34d399":activeMeta.color }}>{p.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Loan details sorted by active strategy */}
        {loanSummary && (
          <>
            <p style={s.sectionSubTitle}>
              Loan Details — Priority Order 
              <span style={{ color: activeMeta.color, fontSize: 10, marginLeft: 8, fontStyle: "italic" }}>
                ({activeTab === "SNOWBALL" ? "Smallest Balance → Ascending" : activeTab === "AVALANCHE" ? "Highest Interest → Descending" : "Optimized Pattern"})
              </span>
            </p>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:12, marginBottom:24 }}>
              {[...loanSummary].sort((a, b) => {
                if (activeTab === "SNOWBALL") return a.principal - b.principal;
                if (activeTab === "AVALANCHE") return b.interestRate - a.interestRate;
                return (b.interestRate - a.interestRate) || (a.principal - b.principal);
              }).map((l, idx) => (
                <div key={l.loanId} style={{ ...s.loanCard, borderLeft: `4px solid ${idx === 0 ? activeMeta.color : "#1e1e3a"}` }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <span style={{ background: activeMeta.color + "22", color: activeMeta.color, fontSize: 9, fontWeight: 800, padding: "2px 6px", borderRadius: 4 }}>#{idx + 1}</span>
                      <span style={{ fontSize:14, fontWeight:700, color:"#e0e0f8" }}>{l.debtName}</span>
                    </div>
                    <span style={{ fontSize:10, color:activeMeta.color, background:activeMeta.color+"18", padding:"2px 8px", borderRadius:6, fontWeight:600 }}>{l.loanType}</span>
                  </div>
                  {[
                    ["Principal",      fmt(l.principal)],
                    ["Interest Rate",  `${l.interestRate}% p.a.`],
                    ["Duration",       `${l.duration} months`],
                    ["EMI",            fmt(l.emi)],
                    ["Total Interest", fmt(l.totalInterest)],
                    ["Due Date",       fmtDue(dueDateByLoan[l.debtName])],
                  ].map(([k, v]) => (
                    <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"5px 0", borderBottom:"1px solid #1a1a30" }}>
                      <span style={{ fontSize:12, color:"#5050a0" }}>{k}</span>
                      <span style={{ fontSize:12, fontWeight:600, color: k==="Due Date"?activeMeta.color:"#c0c0e0" }}>{v}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Payment Schedule Table WITH Due Date column */}
        {scheduleRows.length > 0 && (
          <>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:12, flexWrap:"wrap", gap:10 }}>
              <p style={s.sectionSubTitle}>Recommended Payment Schedule</p>
              {activeTab === "HYBRID" && (
                <div style={{ background:"rgba(244,114,182,0.06)", border:"1px solid rgba(244,114,182,0.2)", borderRadius:10, padding:"10px 16px", fontSize:12 }}>
                  <p style={{ color:"#f472b6", fontWeight:700, margin:"0 0 4px 0" }}>Which is more important to you — time or amount?</p>
                  <p style={{ color:"#a0a0c0", margin:0, fontSize:11 }}>
                    {hybridPref === "time" 
                      ? "✓ Focus: Time → Higher EMI with a shorter tenure" 
                      : "✓ Focus: Amount → Lower EMI by extending the tenure"}
                  </p>
                </div>
              )}
            </div>
            <div style={s.tableWrap}>
              <table style={s.table}>
                <thead>
                  <tr>
                    {["Month","Due Date","Loan","Payment","Principal","Interest","Remaining"].map((h) => (
                      <th key={h} style={s.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shownRows.map((row, i) => (
                    <tr key={i} style={{ background: i%2===0?"transparent":"rgba(255,255,255,0.02)" }}>
                      <td style={s.td}>{row.month}</td>
                      <td style={{ ...s.td, color:"#a78bfa", fontWeight:600 }}>
                        {computeDue(row.paymentDueDate, row.month)}
                      </td>
                      <td style={{ ...s.td, color:"#c0c0e0", fontWeight:600 }}>{row.loanName}</td>
                      <td style={{ ...s.td, color:activeMeta.color, fontWeight:700 }}>{fmt(row.payment)}</td>
                      <td style={s.td}>{fmt(row.principal)}</td>
                      <td style={{ ...s.td, color:"#f59e0b" }}>{fmt(row.interest)}</td>
                      <td style={{ ...s.td, color: row.remainingBalance===0?"#34d399":"#8080a0" }}>
                        {row.remainingBalance===0?"✓ Cleared":fmt(row.remainingBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {scheduleRows.length > 13 && (
              <button onClick={() => setExpanded((v) => !v)} style={s.expandBtn}>
                {expanded
                  ? <><ChevronUp size={14} style={{ marginRight:6 }}/>Show Less</>
                  : <><ChevronDown size={14} style={{ marginRight:6 }}/>Show All {scheduleRows.length} Entries</>}
              </button>
            )}
          </>
        )}
      </div>

      {/* Financial Health */}
      <div style={s.card}>
        <h3 style={s.cardTitle}>Financial Health Analysis</h3>
        <p style={s.cardSub}>Based on your income, debt load, and DTI ratio</p>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))", gap:14, marginTop:16 }}>
          {[
            { label:"Health Status",  value: financialHealth??"-",                            color: dtiColor  },
            { label:"Health Score",   value: `${healthScore??0}/100`,                         color: dtiColor  },
            { label:"Monthly Income", value: monthlySalary>0?fmt(monthlySalary):"Not set",    color:"#60a5fa"  },
            { label:"Total Debt",     value: fmt(totalPrincipal),                             color:"#a78bfa"  },
            { label:"DTI Ratio",      value: dtiRatio>0?`${dtiRatio}%`:"Set salary →",       color: dtiColor  },
            { label:"Monthly EMI",    value: fmt(totalEMI),                                   color:"#f472b6"  },
          ].map((m) => (
            <div key={m.label} style={s.healthCard}>
              <span style={{ fontSize:22, fontWeight:800, color:m.color }}>{m.value}</span>
              <span style={{ fontSize:11, color:"#5050a0" }}>{m.label}</span>
            </div>
          ))}
        </div>
        {!monthlySalary && (
          <div style={{ marginTop:12, padding:"10px 14px", background:"rgba(251,191,36,0.06)", border:"1px solid rgba(251,191,36,0.2)", borderRadius:8, fontSize:12, color:"#a0a080" }}>
            💡 Go to <strong>Profile → Monthly Salary</strong> to enable DTI and Financial Health Score.
          </div>
        )}
        <div style={{ marginTop:12, padding:"12px 16px", background:"rgba(52,211,153,0.05)", border:"1px solid rgba(52,211,153,0.2)", borderRadius:10, fontSize:13, color:"#6060a0", lineHeight:1.7 }}>
          • Maintain timely payments on existing loans to protect your credit score<br/>
          • {monthlySalary>0&&dtiRatio<20?"DTI below 20% is excellent — you have good borrowing capacity":"Update your salary in Profile for full DTI analysis"}<br/>
          • The <strong style={{ color:STRAT_META[optimalStrategy]?.color }}>{optimalStrategy}</strong> strategy minimises your total interest for this loan profile
        </div>
      </div>

      {/* Hybrid Preference Modal */}
      {showHybridModal && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={{ ...s.compIcon, color:"#f472b6", background:"#f472b618", margin:"0 auto 16px" }}><ShieldCheck size={28}/></div>
            <h3 style={s.modalTitle}>Refine Hybrid Strategy</h3>
            <p style={s.modalSub}>Which is more important to you — time or amount?</p>
            
            <div style={{ display:"flex", flexDirection:"column", gap:12, marginTop:24 }}>
              <button 
                onClick={() => { setHybridPref("time"); setShowHybridModal(false); }}
                style={{ ...s.prefBtn, border: hybridPref==="time" ? "2px solid #f472b6" : "1px solid #1e1e3a" }}
              >
                <div style={{ textAlign:"left" }}>
                  <p style={{ fontWeight:700, color:"#f0f0ff", marginBottom:2 }}>Time</p>
                  <p style={{ fontSize:11, color:"#5050a0" }}>Higher EMI with a shorter tenure</p>
                </div>
              </button>

              <button 
                onClick={() => { setHybridPref("amount"); setShowHybridModal(false); }}
                style={{ ...s.prefBtn, border: hybridPref==="amount" ? "2px solid #f472b6" : "1px solid #1e1e3a" }}
              >
                <div style={{ textAlign:"left" }}>
                  <p style={{ fontWeight:700, color:"#f0f0ff", marginBottom:2 }}>Amount</p>
                  <p style={{ fontSize:11, color:"#5050a0" }}>Lower EMI by extending the tenure</p>
                </div>
              </button>
            </div>

            <button onClick={() => setShowHybridModal(false)} style={s.cancelPrefBtn}>
              Keep Current Selection
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"6px 0", borderBottom:"1px solid #1a1a30" }}>
      <span style={{ fontSize:12, color:"#5050a0" }}>{label}</span>
      <span style={{ fontSize:13, fontWeight:700, color }}>{value}</span>
    </div>
  );
}

function Loader() {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"60vh" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ width:40, height:40, border:"3px solid #2a2a4a", borderTop:"3px solid #a78bfa", borderRadius:"50%", animation:"spin 0.8s linear infinite", margin:"0 auto 16px" }} />
        <p style={{ color:"#5050a0", fontSize:14 }}>Calculating your optimal repayment strategy…</p>
      </div>
    </div>
  );
}

const s = {
  page:           { display:"flex", flexDirection:"column", gap:24 },
  header:         { marginBottom:4 },
  title:          { fontSize:"clamp(1.4rem,2.5vw,1.9rem)", fontWeight:800, color:"#f0f0ff", marginBottom:6, letterSpacing:"-0.02em" },
  subtitle:       { fontSize:14, color:"#5050a0" },
  errorBanner:    { display:"flex", alignItems:"center", gap:10, background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.25)", borderRadius:10, padding:"12px 16px", fontSize:13, color:"#f87171" },
  statGrid:       { display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:16 },
  statCard:       { background:"rgba(13,13,36,0.85)", backdropFilter:"blur(12px)", border:"1px solid #1e1e3a", borderRadius:16, padding:"18px", display:"flex", alignItems:"center", gap:14 },
  statIcon:       { width:44, height:44, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
  statValue:      { fontSize:20, fontWeight:800, marginBottom:2 },
  statLabel:      { fontSize:12, color:"#5050a0" },
  compareGrid:    { display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:16 },
  compareCard:    { background:"rgba(13,13,36,0.85)", backdropFilter:"blur(12px)", borderRadius:16, padding:"24px", transition:"border 0.2s" },
  compIcon:       { display:"inline-flex", alignItems:"center", justifyContent:"center", width:44, height:44, borderRadius:12, marginBottom:12 },
  compTitle:      { fontSize:16, fontWeight:800, color:"#e0e0f8", marginBottom:12 },
  card:           { background:"rgba(13,13,36,0.85)", backdropFilter:"blur(12px)", border:"1px solid #1e1e3a", borderRadius:16, padding:"24px" },
  cardTitle:      { fontSize:15, fontWeight:700, color:"#d0d0f0", marginBottom:4 },
  cardSub:        { fontSize:12, color:"#4040a0" },
  chartLabel:     { fontSize:12, fontWeight:600, color:"#6060a0", marginBottom:8 },
  detailHeader:   { display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:20, marginBottom:24 },
  pill:           { background:"rgba(255,255,255,0.04)", border:"1px solid #2a2a4a", borderRadius:12, padding:"12px 18px", display:"flex", flexDirection:"column", gap:4, minWidth:120 },
  pillLabel:      { fontSize:11, color:"#4040a0", textTransform:"uppercase", letterSpacing:"0.06em" },
  sectionSubTitle:{ fontSize:11, fontWeight:700, color:"#5050a0", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:12 },
  loanCard:       { background:"#08081a", border:"1px solid #1e1e3a", borderRadius:12, padding:"16px" },
  tableWrap:      { overflowX:"auto", borderRadius:12, border:"1px solid #1e1e3a" },
  table:          { width:"100%", borderCollapse:"collapse", fontSize:13 },
  th:             { textAlign:"left", padding:"12px 14px", fontSize:11, fontWeight:700, color:"#5050a0", textTransform:"uppercase", letterSpacing:"0.06em", background:"rgba(255,255,255,0.03)", borderBottom:"1px solid #1e1e3a", whiteSpace:"nowrap" },
  td:             { padding:"10px 14px", color:"#8080a0", borderBottom:"1px solid #0f0f20", whiteSpace:"nowrap" },
  expandBtn:      { display:"flex", alignItems:"center", justifyContent:"center", background:"transparent", border:"1px solid #2a2a4a", color:"#a78bfa", padding:"10px 20px", borderRadius:8, fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit", marginTop:12 },
  healthCard:     { background:"rgba(255,255,255,0.03)", border:"1px solid #1e1e3a", borderRadius:12, padding:"16px", display:"flex", flexDirection:"column", gap:6, alignItems:"center", textAlign:"center" },
  modalOverlay:   { position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(4px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 },
  modal:          { background: "#0d0d24", border: "1px solid #2a2a4a", borderRadius: 20, padding: "32px", maxWidth: 400, width: "100%", textAlign: "center", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" },
  modalTitle:     { fontSize: 20, fontWeight: 800, color: "#f0f0ff", marginBottom: 8 },
  modalSub:       { fontSize: 13, color: "#5050a0", lineHeight: 1.6 },
  prefBtn:        { background: "rgba(255,255,255,0.02)", borderRadius: 12, padding: "16px 20px", cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", border: "1px solid #1e1e3a", fontFamily: "inherit" },
  cancelPrefBtn:  { marginTop: 20, background: "transparent", border: "none", color: "#5050a0", fontSize: 12, cursor: "pointer", textDecoration: "underline" },
};
