import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import { Mail, MapPin, ArrowRight, Send, CheckCircle2 } from "lucide-react";

const TEAM_EMAIL = "prasanna.srinivasan.edu@gmail.com";

const INFO_CARDS = [
  {
    icon: <Mail   size={22} />, color: "#a78bfa",
    title: "Email Us",
    line1: "For support or feedback:",
    line2: TEAM_EMAIL,
    href: `mailto:${TEAM_EMAIL}`,
    linkLabel: "Send Email",
  },
  {
    icon: <MapPin size={22} />, color: "#f472b6",
    title: "Institution",
    line1: "Built at",
    line2: " Chennai",
    href: null, linkLabel: null,
  },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);

  useEffect(() => {
    AOS.init({ duration: 650, once: true, easing: "ease-out-cubic" });
  }, []);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const body    = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`);
    const subject = encodeURIComponent(form.subject || "UnDebt Contact");
    window.location.href = `mailto:${TEAM_EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <>
      {/* ── Hero ── */}
      <section style={s.hero}>
        <div style={s.glow} />
        <div data-aos="fade-up" style={s.badge}><span style={s.dot} /> Get In Touch</div>
        <h1 data-aos="fade-up" data-aos-delay="80" style={s.heroTitle}>
          Contact the <span style={s.grad}>UnDebt Team</span>
        </h1>
        <p data-aos="fade-up" data-aos-delay="160" style={s.heroSub}>
          Have a question, suggestion, or found a bug? Reach out — we'd love to hear from you.
        </p>
      </section>

      {/* ── Info Cards ── */}
      <section style={s.infoSection}>
        {INFO_CARDS.map((c, i) => (
          <div key={i} data-aos="fade-up" data-aos-delay={i * 80} style={s.infoCard}>
            <div style={{ ...s.infoIcon, color: c.color, background: c.color + "15" }}>{c.icon}</div>
            <h3 style={s.infoTitle}>{c.title}</h3>
            <p style={s.infoLine1}>{c.line1}</p>
            <p style={{ ...s.infoLine2, color: c.color }}>{c.line2}</p>
            {c.href && (
              <a href={c.href} target="_blank" rel="noreferrer" style={{ ...s.infoLink, color: c.color }}>
                {c.linkLabel} →
              </a>
            )}
          </div>
        ))}
      </section>

      {/* ── Form ── */}
      <section style={s.formSection}>
        <div data-aos="fade-right" style={s.formLeft}>
          <p style={s.eyebrow}>Send a Message</p>
          <h2 style={s.formTitle}>We Read Every Message</h2>
          <p style={s.formSub}>
          
          </p>
          <div style={s.teamBox}>
            <p style={s.teamLabel}>Built by</p>
            {["UNDEBET TEAM "].map((m) => (
              <p key={m} style={s.teamMember}>{m}</p>
            ))}
            <p style={s.teamGuide}></p>
          </div>
        </div>

        <div data-aos="fade-left" style={s.formRight}>
          {sent ? (
            <div style={s.successBox}>
              <CheckCircle2 size={40} color="#34d399" style={{ marginBottom: 16 }} />
              <h3 style={s.successTitle}>Mail Client Opened!</h3>
              <p style={s.successSub}>
                Your default email app should have opened with a pre-filled message.
                If not, email us directly at <span style={{ color: "#a78bfa" }}>{TEAM_EMAIL}</span>
              </p>
              <button onClick={() => setSent(false)} style={s.resetBtn}>Send Another</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={s.form}>
              <div style={s.row}>
                <div style={s.fieldGroup}>
                  <label style={s.label}>Your Name</label>
                  <input name="name" value={form.name} onChange={handleChange} required placeholder="John Doe" style={s.input} />
                </div>
                <div style={s.fieldGroup}>
                  <label style={s.label}>Your Email</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="john@example.com" style={s.input} />
                </div>
              </div>
              <div style={s.fieldGroup}>
                <label style={s.label}>Subject</label>
                <input name="subject" value={form.subject} onChange={handleChange} placeholder="Feedback / Bug Report / Question" style={s.input} />
              </div>
              <div style={s.fieldGroup}>
                <label style={s.label}>Message</label>
                <textarea name="message" value={form.message} onChange={handleChange} required placeholder="Write your message here..." rows={5} style={{ ...s.input, resize: "vertical" }} />
              </div>
              <button type="submit" style={s.submitBtn}>
                <Send size={16} style={{ marginRight: 8 }} />Send via Email App
              </button>
              <p style={s.formNote}>This opens your email client with a pre-filled message.</p>
            </form>
          )}
        </div>
      </section>

      {/* ── CTA ── */}
      <section data-aos="fade-up" style={s.cta}>
        <h2 style={s.ctaTitle}>Ready to Use UnDebt?</h2>
        <Link to="/register" style={s.btnPrimary}>Create Free Account &nbsp;<ArrowRight size={16} /></Link>
      </section>
    </>
  );
}

const s = {
  hero:        { padding: "140px 8% 60px", textAlign: "center", position: "relative", overflow: "hidden" },
  glow:        { position: "absolute", top: "30%", left: "50%", transform: "translateX(-50%)", width: 500, height: 250, borderRadius: "50%", background: "radial-gradient(ellipse,#7c3aed20 0%,transparent 70%)", pointerEvents: "none" },
  badge:       { display: "inline-flex", alignItems: "center", gap: 8, background: "#1a1a35", border: "1px solid #3b3b6b", borderRadius: 100, padding: "6px 16px", fontSize: 12, color: "#a78bfa", fontWeight: 600, marginBottom: 24 },
  dot:         { width: 7, height: 7, borderRadius: "50%", background: "#a78bfa", boxShadow: "0 0 8px #a78bfa", display: "inline-block" },
  heroTitle:   { fontSize: "clamp(1.8rem,4vw,3rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 16, letterSpacing: "-0.025em" },
  grad:        { background: "linear-gradient(135deg,#a78bfa,#60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  heroSub:     { fontSize: 16, color: "#7070a0", lineHeight: 1.75, maxWidth: 480, margin: "0 auto" },
  infoSection: { display: "flex", gap: 24, flexWrap: "wrap", padding: "0 8% 60px", justifyContent: "center" },
  infoCard:    { background: "#0d0d24", border: "1px solid #1e1e3a", borderRadius: 16, padding: "28px 24px", flex: "1 1 220px", maxWidth: 280 },
  infoIcon:    { display: "inline-flex", alignItems: "center", justifyContent: "center", width: 48, height: 48, borderRadius: 12, marginBottom: 16 },
  infoTitle:   { fontSize: 16, fontWeight: 700, color: "#d0d0f0", marginBottom: 8 },
  infoLine1:   { fontSize: 12, color: "#5050a0", marginBottom: 4 },
  infoLine2:   { fontSize: 13, fontWeight: 600, marginBottom: 12, wordBreak: "break-all" },
  infoLink:    { fontSize: 13, fontWeight: 600, textDecoration: "none" },
  formSection: { display: "flex", gap: 60, flexWrap: "wrap", padding: "40px 8% 80px", alignItems: "flex-start" },
  formLeft:    { flex: "1 1 280px", maxWidth: 400 },
  eyebrow:     { fontSize: 11, fontWeight: 700, color: "#7c3aed", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 },
  formTitle:   { fontSize: "clamp(1.4rem,2.5vw,1.9rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 14 },
  formSub:     { fontSize: 14, color: "#6060a0", lineHeight: 1.7, marginBottom: 28 },
  teamBox:     { background: "#0d0d24", border: "1px solid #1e1e3a", borderRadius: 12, padding: "20px 18px" },
  teamLabel:   { fontSize: 11, fontWeight: 700, color: "#5050a0", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.08em" },
  teamMember:  { fontSize: 13, color: "#8080b0", marginBottom: 4 },
  teamGuide:   { fontSize: 12, color: "#5050a0", marginTop: 10 },
  formRight:   { flex: "1 1 340px" },
  form:        { display: "flex", flexDirection: "column", gap: 20 },
  row:         { display: "flex", gap: 16, flexWrap: "wrap" },
  fieldGroup:  { display: "flex", flexDirection: "column", gap: 7, flex: 1, minWidth: 140 },
  label:       { fontSize: 13, fontWeight: 600, color: "#8080b0" },
  input:       { background: "#0d0d24", border: "1px solid #2a2a4a", borderRadius: 10, padding: "12px 14px", color: "#e0e0f8", fontSize: 14, outline: "none", fontFamily: "inherit" },
  submitBtn:   { display: "inline-flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", padding: "14px 28px", borderRadius: 10, fontWeight: 700, fontSize: 14, border: "none", cursor: "pointer", boxShadow: "0 4px 20px #7c3aed40", fontFamily: "inherit" },
  formNote:    { fontSize: 12, color: "#4040a0", textAlign: "center" },
  successBox:  { background: "#0d0d24", border: "1px solid #34d39930", borderRadius: 16, padding: "48px 32px", textAlign: "center" },
  successTitle:{ fontSize: 20, fontWeight: 800, color: "#34d399", marginBottom: 12 },
  successSub:  { fontSize: 14, color: "#6060a0", lineHeight: 1.7, marginBottom: 24 },
  resetBtn:    { background: "transparent", border: "1px solid #3b3b6b", color: "#a78bfa", padding: "10px 24px", borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit" },
  cta:         { padding: "60px 8%", textAlign: "center", borderTop: "1px solid #1e1e3a" },
  ctaTitle:    { fontSize: "clamp(1.4rem,2.5vw,2rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 24 },
  btnPrimary:  { display: "inline-flex", alignItems: "center", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", padding: "13px 28px", borderRadius: 10, fontWeight: 700, fontSize: 14, textDecoration: "none", boxShadow: "0 4px 20px #7c3aed40" },
};