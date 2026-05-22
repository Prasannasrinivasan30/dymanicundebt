import { useEffect } from "react";
import { Link } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import {
  TrendingDown, Zap, ShieldCheck, BarChart3,
  ArrowRight, CheckCircle2,
} from "lucide-react";

const HERO_IMAGE =
  "https://img.freepik.com/premium-photo/advertisement-banner-as-currency-exchange-illustrating-importance-currency-global_980716-105949.jpg";

const STRATEGIES = [
  {
    icon: <TrendingDown size={26} />, color: "#a78bfa",
    name: "Avalanche", tagline: "Leak stopper",
    desc: "Pays off highest-interest debt first.",
  },
  {
    icon: <Zap size={26} />, color: "#34d399",
    name: "Snowball", tagline: "climb mode",
    desc: "Clears smallest balances first.",
  },
  {
    icon: <ShieldCheck size={26} />, color: "#f472b6",
    name: "Hybrid", tagline: "Optimal Balance",
    desc: "Time Vs Money.",
  },
  {
    icon: <BarChart3 size={26} />, color: "#60a5fa",
    name: "Analytics", tagline: "Full Visibility",
    desc: "See how your debt is reducing step by step.",
  },
];

const HOW_STEPS = [
  { num: "01", icon: <CheckCircle2 size={22} color="#a78bfa" />, title: "Create Your Free Account", desc: "Sign up with your name, email and a password. No credit card, no bank access, no hidden charges." },
  { num: "02", icon: <BarChart3 size={22} color="#34d399" />, title: "Enter Your Loan Details", desc: "Add each loan — principal amount, interest rate, duration, and minimum payment. Supports all types: personal, home, car, education, credit card." },
  { num: "03", icon: <ShieldCheck size={22} color="#f472b6" />, title: "Get Your Repayment Plan", desc: "Instantly see Snowball, Avalanche and Hybrid strategies compared side-by-side with real EMI calculations and total interest cost." },
  { num: "04", icon: <TrendingDown size={22} color="#60a5fa" />, title: "Track & Get Reminders", desc: "Receive email payment reminders before your due date. Monitor your progress and watch your debt-free date get closer every month." },
];

const METRICS = [
  { label: "Repayment Strategies", value: "3",   sub: "Snowball · Avalanche · Hybrid"           },
  { label: "EMI Calculation",      value: "₹",   sub: "Reducing balance — Indian bank standard" },
  { label: "Financial Score",      value: "DTI", sub: "Debt-to-income ratio analysis"           },
  { label: "Email Reminders",      value: "✉",   sub: "Auto payment due date alerts"            },
];

export default function Home() {
  useEffect(() => {
    AOS.init({ duration: 650, once: true, easing: "ease-out-cubic" });
  }, []);

  return (
    <>
      {/* ══════════ HERO — full-screen background image ══════════ */}
      <section
        style={{
          position: "relative",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          overflow: "hidden",
          padding: "140px 8% 100px",
        }}
      >
        {/* ── Background image ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${HERO_IMAGE})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            zIndex: 0,
          }}
        />

        {/* ── Dark overlay so text stays readable ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(120deg, rgba(8,8,26,0.92) 0%, rgba(8,8,26,0.75) 50%, rgba(8,8,26,0.55) 100%)",
            zIndex: 1,
          }}
        />

        {/* ── Purple ambient glow on top of overlay ── */}
        <div
          style={{
            position: "absolute",
            top: "20%",
            left: "0%",
            width: 600,
            height: 500,
            borderRadius: "50%",
            background: "radial-gradient(circle, #7c3aed18 0%, transparent 70%)",
            pointerEvents: "none",
            zIndex: 2,
          }}
        />

        {/* ── Hero content ── */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            maxWidth: 680,
            width: "100%",
          }}
        >
          <div data-aos="fade-up" style={s.badge}>
            <span style={s.badgeDot} />
            Free Debt Repayment Optimizer
          </div>

          <h1 data-aos="fade-up" data-aos-delay="80" style={s.heroTitle}>
            Take Control of<br />
            <span style={s.heroGrad}>Your Debts!</span>
          </h1>

          <p data-aos="fade-up" data-aos-delay="160" style={s.heroSub}>
            Stop stressing about multiple EMIs. UnDebt compares Snowball, Avalanche
            and Hybrid strategies using real EMI math to find your fastest path to
            becoming debt-free — with actual numbers, not generic advice.
          </p>

          <div data-aos="fade-up" data-aos-delay="240" style={s.ctaRow}>
            <Link to="/register" style={s.btnPrimary}>
              Start Your Journey &nbsp;<ArrowRight size={17} />
            </Link>
            <Link to="/how-it-works" style={s.btnOutline}>
              How It Works
            </Link>
          </div>

          <div data-aos="fade-up" data-aos-delay="300" style={s.checks}>
            {["No bank access required", "Supports all loan types", "100% Free"].map((t) => (
              <span key={t} style={s.check}>
                <CheckCircle2 size={13} color="#a78bfa" style={{ marginRight: 5 }} />
                {t}
              </span>
            ))}
          </div>

          {/* ── Floating stat pills over the bg ── */}
          <div data-aos="fade-up" data-aos-delay="360" style={s.statRow}>
            {[
              { label: "Interest Saved",   value: "₹2.1L", color: "#34d399" },
              { label: "Months Faster",    value: "6 mo",  color: "#a78bfa" },
              { label: "Best Strategy",    value: "Hybrid",color: "#f472b6" },
            ].map((st) => (
              <div key={st.label} style={s.statPill}>
                <span style={{ ...s.statValue, color: st.color }}>{st.value}</span>
                <span style={s.statLabel}>{st.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ STRATEGIES ══════════ */}
      <section style={s.section}>
        <div data-aos="fade-up" style={s.sectionHead}>
          <p style={s.eyebrow}>What We Offer</p>
          <h2 style={s.sectionTitle}>Three Strategies. One Optimal Plan.</h2>
          <p style={s.sectionSub}>
            UnDebt runs all three repayment methods simultaneously on your real loan data
            and shows exactly which one saves you the most interest.
          </p>
        </div>
        <div style={s.cardGrid}>
          {STRATEGIES.map((st, i) => (
            <div key={i} data-aos="fade-up" data-aos-delay={i * 80} style={s.featureCard}>
              <div style={{ ...s.iconBox, color: st.color, background: st.color + "15" }}>
                {st.icon}
              </div>
              <div style={{ ...s.featureTag, color: st.color }}>{st.tagline}</div>
              <h3 style={s.featureTitle}>{st.name}</h3>
              <p style={s.featureDesc}>{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ HOW IT WORKS ══════════ */}
      <section style={{ ...s.section, background: "#0a0a1e" }}>
        <div data-aos="fade-up" style={s.sectionHead}>
          <p style={s.eyebrow}>Simple Process</p>
          <h2 style={s.sectionTitle}>Debt-Free in 4 Steps</h2>
        </div>
        <div style={s.stepsGrid}>
          {HOW_STEPS.map((step, i) => (
            <div key={i} data-aos="fade-up" data-aos-delay={i * 90} style={s.stepCard}>
              <div style={s.stepTopRow}>
                <span style={s.stepNum}>{step.num}</span>
                {step.icon}
              </div>
              <h3 style={s.stepTitle}>{step.title}</h3>
              <p style={s.stepDesc}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ METRICS ══════════ */}
      <section style={s.metricsSection}>
        {METRICS.map((m, i) => (
          <div key={i} data-aos="fade-up" data-aos-delay={i * 70} style={s.metricCard}>
            <span style={s.metricValue}>{m.value}</span>
            <span style={s.metricLabel}>{m.label}</span>
            <span style={s.metricSub}>{m.sub}</span>
          </div>
        ))}
      </section>

      {/* ══════════ CTA ══════════ */}
      <section data-aos="fade-up" style={s.ctaSection}>
        <div style={s.glow3} />
        <h2 style={s.ctaTitle}>Ready to Become Debt-Free?</h2>
        <p style={s.ctaSub}>
          Enter your loans, get your personalized repayment plan in seconds.
          No bank login. No credit check. No cost.
        </p>
        <div style={s.ctaBtns}>
          <Link to="/register" style={s.btnPrimary}>
            Create Free Account &nbsp;<ArrowRight size={17} />
          </Link>
          <Link to="/login" style={s.btnOutline}>
            Already have an account?
          </Link>
        </div>
      </section>
    </>
  );
}

const s = {
  /* ── Hero text ── */
  badge:        { display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(26,26,53,0.85)", backdropFilter: "blur(10px)", border: "1px solid #3b3b6b", borderRadius: 100, padding: "6px 16px", fontSize: 12, color: "#a78bfa", fontWeight: 600, marginBottom: 28 },
  badgeDot:     { width: 7, height: 7, borderRadius: "50%", background: "#a78bfa", boxShadow: "0 0 8px #a78bfa", display: "inline-block" },
  heroTitle:    { fontSize: "clamp(2.2rem,5vw,4rem)", fontWeight: 800, lineHeight: 1.1, color: "#f0f0ff", marginBottom: 22, letterSpacing: "-0.025em", textShadow: "0 2px 20px rgba(0,0,0,0.5)" },
  heroGrad:     { background: "linear-gradient(135deg,#a78bfa,#60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  heroSub:      { fontSize: 17, lineHeight: 1.8, color: "#c0c0d8", marginBottom: 38, maxWidth: 560, textShadow: "0 1px 8px rgba(0,0,0,0.6)" },
  ctaRow:       { display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 28 },
  btnPrimary:   { display: "inline-flex", alignItems: "center", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", padding: "14px 28px", borderRadius: 10, fontWeight: 700, fontSize: 15, textDecoration: "none", boxShadow: "0 4px 24px #7c3aed60" },
  btnOutline:   { display: "inline-flex", alignItems: "center", color: "#e0e0ff", padding: "14px 28px", borderRadius: 10, fontWeight: 600, fontSize: 15, textDecoration: "none", border: "1px solid rgba(167,139,250,0.5)", backdropFilter: "blur(8px)", background: "rgba(255,255,255,0.05)" },
  checks:       { display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 40 },
  check:        { display: "flex", alignItems: "center", fontSize: 13, color: "#a0a0c0", textShadow: "0 1px 4px rgba(0,0,0,0.5)" },
  statRow:      { display: "flex", gap: 14, flexWrap: "wrap" },
  statPill:     { display: "flex", flexDirection: "column", gap: 3, background: "rgba(8,8,26,0.75)", backdropFilter: "blur(12px)", border: "1px solid #2a2a4a", borderRadius: 12, padding: "12px 20px" },
  statValue:    { fontSize: 20, fontWeight: 800 },
  statLabel:    { fontSize: 11, color: "#6060a0" },

  /* ── Sections ── */
  section:      { padding: "90px 8%", background: "#08081a" },
  sectionHead:  { textAlign: "center", marginBottom: 60, maxWidth: 640, margin: "0 auto 60px" },
  eyebrow:      { fontSize: 12, fontWeight: 700, color: "#7c3aed", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 },
  sectionTitle: { fontSize: "clamp(1.6rem,3vw,2.4rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 16, lineHeight: 1.2, letterSpacing: "-0.02em" },
  sectionSub:   { fontSize: 15, color: "#7070a0", lineHeight: 1.7 },
  cardGrid:     { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 24, marginTop: 60 },
  featureCard:  { background: "#0d0d24", border: "1px solid #1e1e3a", borderRadius: 16, padding: "28px 24px" },
  iconBox:      { display: "inline-flex", alignItems: "center", justifyContent: "center", width: 50, height: 50, borderRadius: 12, marginBottom: 16 },
  featureTag:   { fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 },
  featureTitle: { fontSize: 18, fontWeight: 700, color: "#e0e0f8", marginBottom: 10 },
  featureDesc:  { fontSize: 14, color: "#6060a0", lineHeight: 1.65 },
  stepsGrid:    { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 24, marginTop: 60 },
  stepCard:     { background: "#0d0d24", border: "1px solid #1e1e3a", borderRadius: 16, padding: "28px 24px" },
  stepTopRow:   { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  stepNum:      { fontSize: 32, fontWeight: 800, color: "#4040a0" },
  stepTitle:    { fontSize: 16, fontWeight: 700, color: "#d0d0f0", marginBottom: 10 },
  stepDesc:     { fontSize: 13, color: "#5050a0", lineHeight: 1.65 },

  /* ── Metrics ── */
  metricsSection: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 1, background: "#1e1e3a", borderTop: "1px solid #1e1e3a", borderBottom: "1px solid #1e1e3a" },
  metricCard:   { background: "#08081a", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "44px 24px", gap: 8 },
  metricValue:  { fontSize: 36, fontWeight: 800, background: "linear-gradient(135deg,#a78bfa,#60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  metricLabel:  { fontSize: 14, fontWeight: 700, color: "#d0d0f0" },
  metricSub:    { fontSize: 12, color: "#5050a0" },

  /* ── CTA ── */
  ctaSection:   { position: "relative", padding: "100px 8%", textAlign: "center", overflow: "hidden" },
  glow3:        { position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 300, background: "radial-gradient(ellipse,#7c3aed1a 0%,transparent 70%)", pointerEvents: "none" },
  ctaTitle:     { fontSize: "clamp(1.8rem,3.5vw,2.8rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 16, letterSpacing: "-0.02em", position: "relative", zIndex: 1 },
  ctaSub:       { fontSize: 16, color: "#7070a0", lineHeight: 1.7, maxWidth: 520, margin: "0 auto 36px", position: "relative", zIndex: 1 },
  ctaBtns:      { display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap", position: "relative", zIndex: 1 },
};