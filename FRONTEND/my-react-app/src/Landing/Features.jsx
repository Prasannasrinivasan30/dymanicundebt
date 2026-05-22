import { useEffect } from "react";
import { Link } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import { TrendingDown, Zap, ShieldCheck, BarChart3, BellRing, Calculator, PieChart, Lock, ArrowRight } from "lucide-react";

const MAIN_FEATURES = [
  {
    icon: <TrendingDown size={32} />, color: "#a78bfa",
    title: "Avalanche Method", subtitle: "Leak stopper",
    points: [
      "Focus on highest interest first",
      "Reduces total interest paid",
      "Saves more money over time",
      "Best for high-interest debts",
    ],
  },
  {
    icon: <Zap size={32} />, color: "#34d399",
    title: "Snowball Method", subtitle: "Climb Mode",
    points: [
      "Sorts debts by balance — smallest first",
      "Clear debts one by one",
      "Builds motivation quickly",
      "Easy to stay consistent",
    ],
  },
  {
    icon: <ShieldCheck size={32} />, color: "#f472b6",
    title: "Hybrid Method", subtitle: "Time vs Money",
    points: [
      "Choose your priority Time / Amount",
      "Switches strategy based on your choice",
      "Balances time and comfort",
      "Personalized for your needs",
    ],
  },
];

const SECONDARY_FEATURES = [
  { icon: <Calculator size={22} />, color: "#60a5fa", title: "Real EMI Calculations",    desc: "Uses the standard Indian reducing balance EMI formula — the same method used by banks. Not approximations." },
  { icon: <BarChart3  size={22} />, color: "#a78bfa", title: "DTI Ratio Analysis",        desc: "Calculates your Debt-to-Income ratio and gives you a Financial Health Score from Excellent to Poor." },
  { icon: <PieChart   size={22} />, color: "#34d399", title: "Interactive Charts",         desc: "Visual repayment timelines, principal vs interest breakdowns, and balance progress charts across all strategies." },
  { icon: <BellRing   size={22} />, color: "#f472b6", title: "Email Reminders",            desc: "Get automatic payment reminder emails before your due date so you never miss an EMI again." },
  { icon: <TrendingDown size={22}/>, color: "#fbbf24", title: "Extra Payment Simulator",  desc: "See exactly how much interest you save if you pay ₹5,000 or ₹10,000 extra every month." },
  { icon: <Lock       size={22} />, color: "#60a5fa", title: "Secure & Private",           desc: "JWT authentication, BCrypt password hashing. Your financial data is never shared with banks or third parties." },
];

export default function Features() {
  useEffect(() => {
    AOS.init({ duration: 650, once: true, easing: "ease-out-cubic" });
  }, []);

  return (
    <>
      {/* ── Hero ── */}
      <section style={s.hero}>
        <div style={s.glow} />
        <div data-aos="fade-up" style={s.badge}><span style={s.badgeDot} /> Everything You Need</div>
        <h1 data-aos="fade-up" data-aos-delay="80" style={s.heroTitle}>
          Powerful Features for<br /><span style={s.grad}>Smart Debt Management</span>
        </h1>
        <p data-aos="fade-up" data-aos-delay="160" style={s.heroSub}>
          UnDebt gives you three proven repayment strategies, real EMI math,
          interactive analytics, and payment reminders — all in one free platform.
        </p>
      </section>

      {/* ── Main 3 Strategies ── */}
      <section style={s.section}>
        <div data-aos="fade-up" style={s.sectionHead}>
          <p style={s.eyebrow}>Core Strategies</p>
          <h2 style={s.sectionTitle}>Three Methods. All Compared. You Choose.</h2>
        </div>
        <div style={s.mainGrid}>
          {MAIN_FEATURES.map((f, i) => (
            <div key={i} data-aos="fade-up" data-aos-delay={i * 100} style={s.mainCard}>
              <div style={{ ...s.iconCircle, color: f.color, background: f.color + "15" }}>{f.icon}</div>
              <div style={{ ...s.tag, color: f.color }}>{f.subtitle}</div>
              <h3 style={s.mainTitle}>{f.title}</h3>
              <ul style={s.ul}>
                {f.points.map((p, j) => (
                  <li key={j} style={s.li}>
                    <span style={{ ...s.bullet, background: f.color }} />{p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── Secondary features ── */}
      <section style={{ ...s.section, background: "#0a0a1e" }}>
        <div data-aos="fade-up" style={s.sectionHead}>
          <p style={s.eyebrow}>Also Included</p>
          <h2 style={s.sectionTitle}>Everything Built In</h2>
        </div>
        <div style={s.secGrid}>
          {SECONDARY_FEATURES.map((f, i) => (
            <div key={i} data-aos="fade-up" data-aos-delay={i * 70} style={s.secCard}>
              <div style={{ ...s.secIcon, color: f.color, background: f.color + "15" }}>{f.icon}</div>
              <h3 style={s.secTitle}>{f.title}</h3>
              <p style={s.secDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section data-aos="fade-up" style={s.cta}>
        <h2 style={s.ctaTitle}>Start Using All Features — Free</h2>
        <p style={s.ctaSub}>No credit card. No bank access. Just your loan details.</p>
        <Link to="/register" style={s.btnPrimary}>Create Account &nbsp;<ArrowRight size={16} /></Link>
      </section>
    </>
  );
}

const s = {
  hero:       { padding: "140px 8% 80px", textAlign: "center", position: "relative", overflow: "hidden" },
  glow:       { position: "absolute", top: "30%", left: "50%", transform: "translateX(-50%)", width: 600, height: 300, borderRadius: "50%", background: "radial-gradient(ellipse,#7c3aed20 0%,transparent 70%)", pointerEvents: "none" },
  badge:      { display: "inline-flex", alignItems: "center", gap: 8, background: "#1a1a35", border: "1px solid #3b3b6b", borderRadius: 100, padding: "6px 16px", fontSize: 12, color: "#a78bfa", fontWeight: 600, marginBottom: 24 },
  badgeDot:   { width: 7, height: 7, borderRadius: "50%", background: "#a78bfa", boxShadow: "0 0 8px #a78bfa", display: "inline-block" },
  heroTitle:  { fontSize: "clamp(1.8rem,4vw,3rem)", fontWeight: 800, lineHeight: 1.15, color: "#f0f0ff", marginBottom: 20, letterSpacing: "-0.025em" },
  grad:       { background: "linear-gradient(135deg,#a78bfa,#60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  heroSub:    { fontSize: 16, color: "#7070a0", lineHeight: 1.75, maxWidth: 560, margin: "0 auto" },
  section:    { padding: "80px 8%", background: "#08081a" },
  sectionHead:{ textAlign: "center", marginBottom: 56, maxWidth: 600, margin: "0 auto 56px" },
  eyebrow:    { fontSize: 11, fontWeight: 700, color: "#7c3aed", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 },
  sectionTitle:{ fontSize: "clamp(1.5rem,2.8vw,2.2rem)", fontWeight: 800, color: "#f0f0ff", lineHeight: 1.2, letterSpacing: "-0.02em" },
  mainGrid:   { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 24, marginTop: 56 },
  mainCard:   { background: "#0d0d24", border: "1px solid #1e1e3a", borderRadius: 18, padding: "32px 28px" },
  iconCircle: { display: "inline-flex", alignItems: "center", justifyContent: "center", width: 60, height: 60, borderRadius: 16, marginBottom: 18 },
  tag:        { fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 },
  mainTitle:  { fontSize: 20, fontWeight: 800, color: "#e0e0f8", marginBottom: 18 },
  ul:         { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 },
  li:         { display: "flex", alignItems: "flex-start", gap: 10, fontSize: 13, color: "#7070a0", lineHeight: 1.6 },
  bullet:     { width: 6, height: 6, borderRadius: "50%", flexShrink: 0, marginTop: 6 },
  secGrid:    { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 20, marginTop: 56 },
  secCard:    { background: "#0d0d24", border: "1px solid #1e1e3a", borderRadius: 14, padding: "24px 20px" },
  secIcon:    { display: "inline-flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, borderRadius: 10, marginBottom: 14 },
  secTitle:   { fontSize: 15, fontWeight: 700, color: "#d0d0f0", marginBottom: 8 },
  secDesc:    { fontSize: 13, color: "#5050a0", lineHeight: 1.65 },
  cta:        { padding: "80px 8%", textAlign: "center", background: "#0a0a1e", borderTop: "1px solid #1e1e3a" },
  ctaTitle:   { fontSize: "clamp(1.5rem,3vw,2.2rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 12 },
  ctaSub:     { fontSize: 15, color: "#6060a0", marginBottom: 32 },
  btnPrimary: { display: "inline-flex", alignItems: "center", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", padding: "13px 28px", borderRadius: 10, fontWeight: 700, fontSize: 14, textDecoration: "none", boxShadow: "0 4px 20px #7c3aed40" },
};