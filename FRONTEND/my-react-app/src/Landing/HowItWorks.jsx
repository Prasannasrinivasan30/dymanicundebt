import { useEffect } from "react";
import { Link } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import { UserPlus, CreditCard, Cpu, PieChart, BellRing, ArrowRight, ChevronRight } from "lucide-react";

const STEPS = [
  {
    num: "01", icon: <UserPlus size={28} />, color: "#a78bfa",
    title: "Create Your Free Account",
    desc: "Sign up with your full name, email and password. Optionally provide your Aadhar and PAN for identity verification. No bank login or credit check required.",
    details: ["Takes less than 60 seconds", "BCrypt-encrypted password — stored securely", "JWT token issued — session stays active in your browser"],
  },
  {
    num: "02", icon: <CreditCard size={28} />, color: "#34d399",
    title: "Enter Your Loan Details",
    desc: "Add each loan you're managing. The system accepts all common loan types and collects the data needed for accurate EMI and interest calculations.",
    details: ["Debt name, loan type (personal, car, home, education, credit card)", "Principal amount, annual interest rate, loan duration in months", "Minimum monthly payment and payment due date"],
  },
  {
    num: "03", icon: <Cpu size={28} />, color: "#f472b6",
    title: "Real-Time Strategy Calculation",
    desc: "The backend runs all three strategies simultaneously on your exact loan data using the standard reducing-balance EMI formula — same as Indian banks.",
    details: ["Snowball: sorts by smallest balance, clears quickly", "Avalanche: sorts by highest interest rate, saves most money", "Hybrid: dynamic programming — re-evaluates best method every month"],
  },
  {
    num: "04", icon: <PieChart size={28} />, color: "#60a5fa",
    title: "View Your Dashboard & Analytics",
    desc: "Your personalized dashboard shows a complete picture of your financial health with interactive charts and a side-by-side strategy comparison.",
    details: ["DTI ratio and financial health score (Excellent / Good / Fair / Poor)", "Total interest saved by each strategy vs normal repayment", "Extra payment simulator — see impact of paying ₹5K–₹20K more monthly"],
  },
  {
    num: "05", icon: <BellRing size={28} />, color: "#fbbf24",
    title: "Get Payment Reminders",
    desc: "UnDebt sends you email reminders before your payment due date so you never miss an EMI. All notifications are stored and accessible in your dashboard.",
    details: ["Email reminder with loan name, amount due, and due date", "Notification history in your dashboard", "Mark reminders as read once you've made the payment"],
  },
];

const FAQ = [
  { q: "Does UnDebt access my bank account?",  a: "No. UnDebt never connects to your bank. You manually enter your loan details. Your data stays only in your account." },
  { q: "What EMI formula does UnDebt use?",    a: "The standard Indian reducing-balance formula: EMI = P × r × (1+r)^n / ((1+r)^n - 1), where r = monthly rate and n = total months. Same as banks." },
  { q: "What is the Hybrid strategy?",         a: "Every month, the system calculates interest impact across all active loans. If the highest-rate loan has significant interest (rate > 10%, monthly interest > ₹500), it switches to Avalanche; otherwise Snowball. This dynamic switching often saves more than either pure method." },
  { q: "What does DTI ratio mean?",            a: "Debt-to-Income ratio = (Total monthly EMI ÷ Monthly salary) × 100. Below 20% is Excellent, 20–36% is Good, 36–50% is Fair, above 50% is Poor." },
  { q: "Can I update my loan details later?",  a: "Yes. You can edit or delete any loan from the Manage Debts page. Recalculating strategy after changes gives you an updated repayment plan." },
];

export default function HowItWorks() {
  useEffect(() => {
    AOS.init({ duration: 650, once: true, easing: "ease-out-cubic" });
  }, []);

  return (
    <>
      {/* ── Hero ── */}
      <section style={s.hero}>
        <div style={s.glow} />
        <div data-aos="fade-up" style={s.badge}><span style={s.dot} /> Simple 5-Step Process</div>
        <h1 data-aos="fade-up" data-aos-delay="80" style={s.heroTitle}>How UnDebt Works</h1>
        <p data-aos="fade-up" data-aos-delay="160" style={s.heroSub}>
          From signup to a personalized repayment plan in under 5 minutes.
          No bank access. No complexity. Just real financial math.
        </p>
      </section>

      {/* ── Steps ── */}
      <section style={s.stepsSection}>
        {STEPS.map((step, i) => (
          <div key={i} data-aos={i % 2 === 0 ? "fade-right" : "fade-left"}
            style={{ ...s.stepRow, flexDirection: i % 2 === 0 ? "row" : "row-reverse" }}>
            <div style={s.stepLeft}>
              <div style={{ ...s.stepIconWrap, color: step.color, background: step.color + "15" }}>{step.icon}</div>
              <span style={s.stepNum}>{step.num}</span>
            </div>
            <div style={s.connector}>
              <div style={{ ...s.connectorLine, background: step.color + "50" }} />
              <ChevronRight size={16} color={step.color} />
            </div>
            <div style={s.stepContent}>
              <div style={{ ...s.stepTag, color: step.color }}>Step {step.num}</div>
              <h2 style={s.stepTitle}>{step.title}</h2>
              <p style={s.stepDesc}>{step.desc}</p>
              <ul style={s.ul}>
                {step.details.map((d, j) => (
                  <li key={j} style={s.li}>
                    <span style={{ ...s.bullet, background: step.color }} />{d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </section>

      {/* ── FAQ ── */}
      <section style={{ ...s.section, background: "#0a0a1e" }}>
        <div data-aos="fade-up" style={s.sectionHead}>
          <p style={s.eyebrow}>Common Questions</p>
          <h2 style={s.sectionTitle}>Frequently Asked</h2>
        </div>
        <div style={s.faqGrid}>
          {FAQ.map((f, i) => (
            <div key={i} data-aos="fade-up" data-aos-delay={i * 60} style={s.faqCard}>
              <h3 style={s.faqQ}>{f.q}</h3>
              <p style={s.faqA}>{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section data-aos="fade-up" style={s.cta}>
        <h2 style={s.ctaTitle}>Ready to Get Your Repayment Plan?</h2>
        <p style={s.ctaSub}>Free account. Takes under a minute.</p>
        <Link to="/register" style={s.btnPrimary}>Get Started &nbsp;<ArrowRight size={16} /></Link>
      </section>
    </>
  );
}

const s = {
  hero:        { padding: "140px 8% 60px", textAlign: "center", position: "relative", overflow: "hidden" },
  glow:        { position: "absolute", top: "30%", left: "50%", transform: "translateX(-50%)", width: 500, height: 250, background: "radial-gradient(ellipse,#7c3aed20 0%,transparent 70%)", pointerEvents: "none" },
  badge:       { display: "inline-flex", alignItems: "center", gap: 8, background: "#1a1a35", border: "1px solid #3b3b6b", borderRadius: 100, padding: "6px 16px", fontSize: 12, color: "#a78bfa", fontWeight: 600, marginBottom: 24 },
  dot:         { width: 7, height: 7, borderRadius: "50%", background: "#a78bfa", boxShadow: "0 0 8px #a78bfa", display: "inline-block" },
  heroTitle:   { fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 16, letterSpacing: "-0.025em" },
  heroSub:     { fontSize: 16, color: "#7070a0", lineHeight: 1.75, maxWidth: 520, margin: "0 auto" },
  stepsSection:{ padding: "80px 8%", display: "flex", flexDirection: "column", gap: 60 },
  stepRow:     { display: "flex", alignItems: "center", gap: 40, flexWrap: "wrap" },
  stepLeft:    { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, flexShrink: 0 },
  stepIconWrap:{ width: 72, height: 72, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center" },
  stepNum:     { fontSize: 13, fontWeight: 800, color: "#3030a0", letterSpacing: "0.05em" },
  connector:   { display: "flex", alignItems: "center", gap: 4, flexShrink: 0 },
  connectorLine:{ width: 40, height: 1 },
  stepContent: { flex: 1, minWidth: 280, background: "#0d0d24", border: "1px solid #1e1e3a", borderRadius: 16, padding: "28px 24px" },
  stepTag:     { fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 },
  stepTitle:   { fontSize: 20, fontWeight: 800, color: "#e0e0f8", marginBottom: 12 },
  stepDesc:    { fontSize: 14, color: "#6060a0", lineHeight: 1.7, marginBottom: 16 },
  ul:          { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 },
  li:          { display: "flex", alignItems: "flex-start", gap: 10, fontSize: 13, color: "#7070a0", lineHeight: 1.6 },
  bullet:      { width: 6, height: 6, borderRadius: "50%", flexShrink: 0, marginTop: 6 },
  section:     { padding: "80px 8%" },
  sectionHead: { textAlign: "center", marginBottom: 48, maxWidth: 560, margin: "0 auto 48px" },
  eyebrow:     { fontSize: 11, fontWeight: 700, color: "#7c3aed", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 },
  sectionTitle:{ fontSize: "clamp(1.5rem,2.8vw,2.2rem)", fontWeight: 800, color: "#f0f0ff", lineHeight: 1.2, letterSpacing: "-0.02em" },
  faqGrid:     { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 20, marginTop: 48 },
  faqCard:     { background: "#0d0d24", border: "1px solid #1e1e3a", borderRadius: 14, padding: "24px 20px" },
  faqQ:        { fontSize: 15, fontWeight: 700, color: "#d0d0f0", marginBottom: 10 },
  faqA:        { fontSize: 13, color: "#5050a0", lineHeight: 1.7 },
  cta:         { padding: "80px 8%", textAlign: "center", borderTop: "1px solid #1e1e3a" },
  ctaTitle:    { fontSize: "clamp(1.5rem,3vw,2.2rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 12 },
  ctaSub:      { fontSize: 15, color: "#6060a0", marginBottom: 32 },
  btnPrimary:  { display: "inline-flex", alignItems: "center", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", padding: "13px 28px", borderRadius: 10, fontWeight: 700, fontSize: 14, textDecoration: "none", boxShadow: "0 4px 20px #7c3aed40" },
};