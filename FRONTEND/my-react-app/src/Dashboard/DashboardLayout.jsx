import { useState, useEffect, useRef } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, CreditCard, ListChecks, TrendingUp,
  BarChart3, Bell, User, LogOut, Menu, X,
} from "lucide-react";
import api from "../axios";

const DASH_BG =
  "https://t4.ftcdn.net/jpg/07/83/38/21/360_F_783382153_K2tSm9im8JrFwApjJdZ2Ib71se6ETS5o.jpg";

const NAV_ITEMS = [
  { to: "/dashboard", icon: <LayoutDashboard size={15} />, label: "Overview" },
  { to: "/dashboard/add-debt", icon: <CreditCard size={15} />, label: "Add Debt" },
  { to: "/dashboard/manage-debts", icon: <ListChecks size={15} />, label: "Manage Debts" },
  { to: "/dashboard/strategy", icon: <TrendingUp size={15} />, label: "Strategy" },
  { to: "/dashboard/analytics", icon: <BarChart3 size={15} />, label: "Analytics" },
];

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const userId = sessionStorage.getItem("userId");
  const name = sessionStorage.getItem("name") || "User";
  const email = sessionStorage.getItem("email") || "";
  const initials = name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  useEffect(() => {
    // Backend: GET /api/notifications/my
    api.get("/notifications/my")
      .then((r) => {
        const unread = (r.data?.notifications ?? []).filter((n) => !n.isRead).length;
        setNotifCount(unread);
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const handleLogout = () => { sessionStorage.clear(); navigate("/login", { replace: true }); };

  const isActive = (path) =>
    path === "/dashboard"
      ? location.pathname === "/dashboard"
      : location.pathname.startsWith(path);

  return (
    <div style={s.root}>
      <div style={s.bgImage} />
      <div style={s.bgOverlay} />

      {/* ── TOP NAVBAR ── */}
      <header style={s.navbar}>

        {/* LEFT: Logo */}
        <Link to="/" style={s.logo}>
          <span style={s.logoIcon}>💳</span>
          <span style={s.logoText}>Un<span style={s.logoAccent}>Debt</span></span>
        </Link>

        {/* SPACER */}
        <div style={{ flex: 1 }} />

        {/* RIGHT: Nav links + icons + logout ── all on right side */}
        <div style={s.rightSection}>

          {/* Desktop nav links */}
          <nav style={s.navLinks}>
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link key={item.to} to={item.to} style={{
                  ...s.navLink,
                  color: active ? "#a78bfa" : "#8080b0",
                  background: active ? "rgba(124,58,237,0.14)" : "transparent",
                  borderBottom: active ? "2px solid #a78bfa" : "2px solid transparent",
                }}>
                  <span style={{ flexShrink: 0 }}>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Divider */}
          <div style={s.divider} />

          {/* Notification bell */}
          <div ref={notifRef} style={{ position: "relative" }}>
            <button style={s.iconBtn}
              onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}>
              <Bell size={18} />
              {notifCount > 0 && (
                <span style={s.badge}>{notifCount > 9 ? "9+" : notifCount}</span>
              )}
            </button>
            {notifOpen && (
              <div style={s.dropdown}>
                <div style={s.dropHead}>
                  <span style={s.dropTitle}>Notifications</span>
                  <Link to="/dashboard/notifications" style={s.dropViewAll} onClick={() => setNotifOpen(false)}>
                    View all
                  </Link>
                </div>
                <div style={s.dropBody}>
                  {notifCount === 0
                    ? <p style={s.dropEmpty}>No new notifications</p>
                    : <p style={s.dropEmpty}>
                      {notifCount} unread.{" "}
                      <Link to="/dashboard/notifications" style={{ color: "#a78bfa" }} onClick={() => setNotifOpen(false)}>
                        View all →
                      </Link>
                    </p>}
                </div>
              </div>
            )}
          </div>

          {/* Profile avatar */}
          <div ref={profileRef} style={{ position: "relative" }}>
            <button style={s.avatarBtn}
              onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}>
              <span style={s.avatarText}>{initials}</span>
            </button>
            {profileOpen && (
              <div style={{ ...s.dropdown, minWidth: 200 }}>
                <div style={s.dropHead}>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "#e0e0f8", margin: 0 }}>{name}</p>
                    <p style={{ fontSize: 11, color: "#5050a0", margin: "3px 0 0" }}>{email}</p>
                  </div>
                </div>
                <div style={s.dropBody}>
                  <Link to="/dashboard/profile" style={s.menuItem} onClick={() => setProfileOpen(false)}>
                    <User size={14} style={{ marginRight: 8 }} /> My Profile
                  </Link>
                  <Link to="/dashboard/notifications" style={s.menuItem} onClick={() => setProfileOpen(false)}>
                    <Bell size={14} style={{ marginRight: 8 }} /> Notifications
                  </Link>
                  <div style={{ height: 1, background: "#1e1e3a", margin: "6px 0" }} />
                  <button onClick={handleLogout} style={s.logoutItem}>
                    <LogOut size={14} style={{ marginRight: 8 }} /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Logout button */}
          <button onClick={handleLogout} style={s.logoutBtn}>
            <LogOut size={15} /><span>Logout</span>
          </button>

          {/* Mobile hamburger */}
          <button style={s.hamburger} onClick={() => setMobileOpen((v) => !v)}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* ── MOBILE DRAWER ── */}
      {mobileOpen && (
        <>
          <div style={s.mobileDrawer}>
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link key={item.to} to={item.to} style={{
                  ...s.mobileNavLink,
                  color: active ? "#a78bfa" : "#9090b8",
                  background: active ? "rgba(124,58,237,0.12)" : "transparent",
                }}>
                  {item.icon}<span>{item.label}</span>
                </Link>
              );
            })}
            <div style={{ height: 1, background: "#1e1e3a", margin: "8px 0" }} />
            <Link to="/dashboard/profile" style={s.mobileNavLink} onClick={() => setMobileOpen(false)}><User size={16} /><span>My Profile</span></Link>
            <Link to="/dashboard/notifications" style={s.mobileNavLink} onClick={() => setMobileOpen(false)}><Bell size={16} /><span>Notifications</span></Link>
            <button onClick={handleLogout} style={s.mobileLogout}><LogOut size={16} /><span>Logout</span></button>
          </div>
          <div style={s.mobileOverlay} onClick={() => setMobileOpen(false)} />
        </>
      )}

      {/* ── PAGE CONTENT ── */}
      <main style={s.content}><Outlet /></main>
    </div>
  );
}

const s = {
  root: { minHeight: "100vh", fontFamily: "'Sora','Segoe UI',sans-serif", position: "relative", color: "#e2e2f0", display: "flex", flexDirection: "column" },
  bgImage: { position: "fixed", inset: 0, backgroundImage: `url("${DASH_BG}")`, backgroundSize: "cover", backgroundPosition: "center", zIndex: 0 },
  bgOverlay: { position: "fixed", inset: 0, background: "linear-gradient(135deg,rgba(8,8,26,0.93) 0%,rgba(8,8,26,0.88) 100%)", zIndex: 1 },
  navbar: { position: "sticky", top: 0, zIndex: 100, display: "flex", alignItems: "center", padding: "0 4%", height: 64, gap: 16, background: "rgba(8,8,26,0.92)", backdropFilter: "blur(18px)", borderBottom: "1px solid #1e1e3a", boxShadow: "0 2px 24px rgba(0,0,0,0.4)" },
  logo: { display: "flex", alignItems: "center", gap: 8, textDecoration: "none", flexShrink: 0 },
  logoIcon: { fontSize: 20 },
  logoText: { fontSize: 18, fontWeight: 800, color: "#f0f0ff", letterSpacing: "-0.02em", whiteSpace: "nowrap" },
  logoAccent: { color: "#a78bfa" },

  /* RIGHT SECTION — all nav + icons together on right */
  rightSection: { display: "flex", alignItems: "center", gap: 8, flexShrink: 0 },
  divider: { width: 1, height: 28, background: "#1e1e3a", margin: "0 4px" },

  /* Nav links inside rightSection */
  navLinks: { display: "flex", alignItems: "center", gap: 2 },
  navLink: { display: "flex", alignItems: "center", gap: 6, padding: "0 12px", height: 64, fontSize: 13, fontWeight: 600, textDecoration: "none", whiteSpace: "nowrap", transition: "color 0.2s, background 0.2s", borderBottom: "2px solid transparent", boxSizing: "border-box" },

  /* Icon buttons */
  iconBtn: { position: "relative", background: "rgba(255,255,255,0.05)", border: "1px solid #2a2a4a", borderRadius: 10, color: "#a0a0c0", cursor: "pointer", width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", top: -6, right: -6, background: "#ef4444", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: "50%", minWidth: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" },
  avatarBtn: { width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg,#7c3aed,#4f46e5)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 13, fontWeight: 800, color: "#fff" },
  logoutBtn: { display: "flex", alignItems: "center", gap: 6, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, color: "#f87171", cursor: "pointer", padding: "7px 12px", fontSize: 12, fontWeight: 600, fontFamily: "inherit", whiteSpace: "nowrap" },
  hamburger: { display: "none", background: "none", border: "none", color: "#a78bfa", cursor: "pointer", padding: 6, borderRadius: 8 },

  /* Dropdown */
  dropdown: { position: "absolute", top: "calc(100% + 10px)", right: 0, minWidth: 220, background: "rgba(13,13,36,0.98)", backdropFilter: "blur(20px)", border: "1px solid #2a2a4a", borderRadius: 14, boxShadow: "0 16px 48px rgba(0,0,0,0.6)", overflow: "hidden", zIndex: 200 },
  dropHead: { padding: "14px 16px", borderBottom: "1px solid #1e1e3a", display: "flex", justifyContent: "space-between", alignItems: "center" },
  dropTitle: { fontSize: 13, fontWeight: 700, color: "#c0c0e0" },
  dropViewAll: { fontSize: 12, color: "#a78bfa", textDecoration: "none", fontWeight: 600 },
  dropBody: { padding: "10px 0" },
  dropEmpty: { fontSize: 13, color: "#5050a0", padding: "8px 16px", lineHeight: 1.6 },
  menuItem: { display: "flex", alignItems: "center", padding: "10px 16px", fontSize: 13, color: "#9090b8", textDecoration: "none" },
  logoutItem: { display: "flex", alignItems: "center", padding: "10px 16px", fontSize: 13, color: "#f87171", background: "none", border: "none", width: "100%", textAlign: "left", fontFamily: "inherit", cursor: "pointer" },

  /* Mobile */
  mobileDrawer: { position: "fixed", top: 64, left: 0, right: 0, zIndex: 99, background: "rgba(10,10,28,0.98)", backdropFilter: "blur(20px)", borderBottom: "1px solid #1e1e3a", display: "flex", flexDirection: "column", padding: "12px 0 16px" },
  mobileNavLink: { display: "flex", alignItems: "center", gap: 12, padding: "13px 24px", fontSize: 14, fontWeight: 500, textDecoration: "none", color: "#9090b8" },
  mobileLogout: { display: "flex", alignItems: "center", gap: 12, padding: "13px 24px", fontSize: 14, fontWeight: 500, color: "#f87171", background: "none", border: "none", fontFamily: "inherit", cursor: "pointer", textAlign: "left" },
  mobileOverlay: { position: "fixed", inset: 0, zIndex: 98, background: "rgba(0,0,0,0.5)" },

  /* Content */
  content: { flex: 1, padding: "28px 4%", position: "relative", zIndex: 2, overflowY: "auto" },
};
