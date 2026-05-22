import { useState, useEffect } from "react";
import { Outlet, useLocation, Link } from "react-router-dom";

const NAV_LINKS = [
    { to: "/", label: "Home" },
    { to: "/features", label: "Features" },
    { to: "/how-it-works", label: "How It Works" },
    { to: "/contact", label: "Contact" },
];

function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();

    // Read sessionStorage to decide whether to show Dashboard button
    const isAuthenticated = !!sessionStorage.getItem("token");

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => setMenuOpen(false), [location.pathname]);

    const isActive = (path) =>
        path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

    const nav = {
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 200,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: scrolled ? "14px 6%" : "22px 6%",
        transition: "all 0.35s ease",
        background: scrolled
            ? "rgba(8,8,26,0.95)"
            : "transparent",
        backdropFilter: scrolled ? "blur(14px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.07)" : "none",
        boxShadow: scrolled ? "0 4px 32px rgba(0,0,0,0.4)" : "none",
    };

    return (
        <>
            <nav style={nav}>
                <Link to="/" style={ns.logo}>
                    <span style={ns.logoIcon}>💳</span>
                    <span style={ns.logoText}>
                        Un<span style={ns.logoAccent}>Debt</span>
                    </span>
                </Link>

                {/* Desktop links */}
                <div style={ns.rightSection}>
                    {/* Nav Links */}
                    <div style={ns.links}>
                        {NAV_LINKS.map((l) => (
                            <Link
                                key={l.to}
                                to={l.to}
                                style={{
                                    ...ns.link,
                                    color: isActive(l.to) ? "#a78bfa" : "#c0c0c0",
                                    fontWeight: isActive(l.to) ? 600 : 500,
                                }}
                            >
                                {l.label}
                                {isActive(l.to) && <span style={ns.activeLine} />}
                            </Link>
                        ))}
                    </div>

                    {/* Auth buttons */}
                    <div style={ns.authBtns}>
                        {isAuthenticated ? (
                            <Link to="/dashboard" style={ns.btnRegister}>Dashboard</Link>
                        ) : (
                            <>
                                <Link to="/login" style={ns.btnLogin}>Login</Link>
                                <Link to="/register" style={ns.btnRegister}>Get Started</Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Hamburger */}
                <button
                    style={ns.hamburger}
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="menu"
                >
                    <span style={{ ...ns.bar, transform: menuOpen ? "translateY(7px) rotate(45deg)" : "none" }} />
                    <span style={{ ...ns.bar, opacity: menuOpen ? 0 : 1 }} />
                    <span style={{ ...ns.bar, transform: menuOpen ? "translateY(-7px) rotate(-45deg)" : "none" }} />
                </button>
            </nav>

            {/* Mobile drawer */}
            <div style={{
                ...ns.drawer,
                transform: menuOpen ? "translateX(0)" : "translateX(100%)",
                opacity: menuOpen ? 1 : 0,
                visibility: menuOpen ? "visible" : "hidden",
            }}>
                <div style={ns.drawerLinks}>
                    {NAV_LINKS.map((l) => (
                        <Link key={l.to} to={l.to} style={{
                            ...ns.drawerLink,
                            color: isActive(l.to) ? "#a78bfa" : "#c0c0c0",
                            background: "transparent",
                        }}>
                            {l.label}
                        </Link>
                    ))}
                    <div style={{ height: 1, background: "#1e1e3a", margin: "8px 0" }} />
                    {isAuthenticated ? (
                        <Link to="/dashboard" style={{ ...ns.drawerLink, color: "#a78bfa", fontWeight: 700 }}>
                            Dashboard →
                        </Link>
                    ) : (
                        <>
                            <Link to="/login" style={ns.drawerLink}>Login</Link>
                            <Link to="/register" style={{ ...ns.drawerLink, color: "#a78bfa", fontWeight: 700 }}>
                                Get Started →
                            </Link>
                        </>
                    )}
                </div>
            </div>

            {menuOpen && (
                <div style={ns.overlay} onClick={() => setMenuOpen(false)} />
            )}
        </>
    );
}

function Footer() {
    return (
        <footer style={fs.footer}>
            <div style={fs.top}>
                <div style={fs.brand}>
                    <span style={fs.logo}>💳 Un<span style={fs.acc}>Debt</span></span>
                    <p style={fs.tagline}>
                        Your free, smart debt repayment optimizer.<br />
                        Built for India. Powered by real financial math.
                    </p>
                </div>

                <div style={fs.linkGroup}>
                    <span style={fs.groupTitle}>Navigate</span>
                    {[
                        { to: "/", label: "Home" },
                        { to: "/features", label: "Features" },
                        { to: "/how-it-works", label: "How It Works" },
                        { to: "/contact", label: "Contact" },
                    ].map((l) => (
                        <Link key={l.to} to={l.to} style={fs.flink}>{l.label}</Link>
                    ))}
                </div>

                <div style={fs.linkGroup}>
                    <span style={fs.groupTitle}>Account</span>
                    <Link to="/register" style={fs.flink}>Create Account</Link>
                    <Link to="/login" style={fs.flink}>Login</Link>
                    <Link to="/dashboard" style={fs.flink}>Dashboard</Link>
                </div>

                <div style={fs.linkGroup}>
                    <span style={fs.groupTitle}>Strategies</span>
                    <span style={fs.ftext}>Snowball Method</span>
                    <span style={fs.ftext}>Avalanche Method</span>
                    <span style={fs.ftext}>Hybrid DP Method</span>
                </div>
            </div>

            <div style={fs.bottom}>
                <span style={fs.copy}>© 2025 UnDebt. Free for personal use.</span>
                <span style={fs.copy}>Made with ❤️ at R.M.K Engineering College, Chennai</span>
            </div>
        </footer>
    );
}

export default function LandingLayout() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [pathname]);

    return (
        <div style={{
            background: "#08081a",
            color: "#e2e2f0",
            fontFamily: "'Sora','Segoe UI',sans-serif",
            minHeight: "100vh",
            overflowX: "hidden",
        }}>
            <Navbar />
            <main>
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}

/* ── Navbar styles ── */
const ns = {
    logo: { display: "flex", alignItems: "center", gap: 10, textDecoration: "none" },
    logoIcon: { fontSize: 22 },
    logoText: { fontSize: 22, fontWeight: 800, color: "#f0f0ff", fontFamily: "'Sora',sans-serif", letterSpacing: "-0.02em" },
    logoAccent: { color: "#a78bfa" },
    links: { display: "flex", gap: 36, alignItems: "center" },
    link: { position: "relative", fontSize: 14, textDecoration: "none", transition: "color 0.2s", paddingBottom: 2, color: "#c0c0c0" },
    activeLine: {
        position: "absolute",
        left: 0,
        bottom: -6,
        width: "100%",
        height: 2,
        background: "#a78bfa",
        borderRadius: 2,
    },
    rightSection: {
        display: "flex",
        alignItems: "center",
        gap: 32,
        marginLeft: "auto", // pushes everything to right
    },
    authBtns: { display: "flex", gap: 10, alignItems: "center" },
    btnLogin: { color: "#a78bfa", fontSize: 13, fontWeight: 600, textDecoration: "none", padding: "8px 18px", border: "1px solid rgba(167,139,250,0.35)", borderRadius: 8 },
    btnRegister: { background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", fontSize: 13, fontWeight: 700, textDecoration: "none", padding: "8px 20px", borderRadius: 8, boxShadow: "0 2px 16px #7c3aed44", whiteSpace: "nowrap" },
    hamburger: { display: "none", flexDirection: "column", gap: 5, background: "none", border: "none", cursor: "pointer", padding: 6, zIndex: 210 },
    bar: { display: "block", width: 22, height: 2, background: "#a78bfa", borderRadius: 2, transition: "transform 0.3s, opacity 0.3s" },
    drawer: { position: "fixed", top: 0, right: 0, bottom: 0, width: 260, zIndex: 205, background: "rgba(10,10,28,0.98)", backdropFilter: "blur(20px)", borderLeft: "1px solid rgba(255,255,255,0.07)", transition: "transform 0.35s ease, opacity 0.35s ease", padding: "80px 0 32px" },
    drawerLinks: { display: "flex", flexDirection: "column" },
    drawerLink: { color: "#c0c0d8", fontSize: 15, fontWeight: 500, textDecoration: "none", padding: "14px 28px", transition: "background 0.2s" },
    overlay: { position: "fixed", inset: 0, zIndex: 204, background: "rgba(0,0,0,0.5)" },
};

/* ── Footer styles ── */
const fs = {
    footer: { background: "#06061a", borderTop: "1px solid #1e1e38", padding: "60px 8% 30px", fontFamily: "'Sora',sans-serif" },
    top: { display: "flex", gap: 60, flexWrap: "wrap", justifyContent: "space-between", marginBottom: 48 },
    brand: { maxWidth: 260 },
    logo: { fontSize: 22, fontWeight: 800, color: "#f0f0ff", display: "block", marginBottom: 14 },
    acc: { color: "#a78bfa" },
    tagline: { fontSize: 14, color: "#5050a0", lineHeight: 1.7 },
    linkGroup: { display: "flex", flexDirection: "column", gap: 10 },
    groupTitle: { fontSize: 12, fontWeight: 700, color: "#5050a0", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 },
    flink: { color: "#7070a8", fontSize: 14, textDecoration: "none" },
    ftext: { color: "#7070a8", fontSize: 14 },
    bottom: { borderTop: "1px solid #1e1e38", paddingTop: 24, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 },
    copy: { fontSize: 13, color: "#404060" },
};