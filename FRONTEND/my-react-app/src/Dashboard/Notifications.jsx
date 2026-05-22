import { useEffect, useState } from "react";
import { Bell, CheckCheck, AlertCircle, BellOff } from "lucide-react";
import api from "../axios";

export default function Notifications() {
  const userId = sessionStorage.getItem("userId");
  const [notifs,  setNotifs]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [marking, setMarking] = useState(null);

  const fetchNotifs = async () => {
    try {
      // Backend: GET /api/notifications/my
      const res = await api.get("/notifications/my");
      setNotifs(res.data?.notifications ?? []);
    } catch {
      setError("Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotifs(); }, []);

  const markRead = async (id) => {
    setMarking(id);
    try {
      // Backend: PUT /api/notifications/read/{notificationId}
      await api.put(`/notifications/read/${id}`);
      setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, isRead: true } : n));
    } catch {
      setError("Failed to mark as read.");
    } finally {
      setMarking(null);
    }
  };

  const markAllRead = async () => {
    try {
      // Backend: PUT /api/notifications/{userId}/read-all
      await api.put(`/notifications/${userId}/read-all`);
      setNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      setError("Failed to mark all as read.");
    }
  };

  const unreadCount = notifs.filter((n) => !n.isRead).length;

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  if (loading) return <Loader />;

  return (
    <div style={s.page}>
      <div style={s.headerRow}>
        <div>
          <h1 style={s.title}>Notifications</h1>
          <p style={s.subtitle}>
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
              : "All caught up!"}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} style={s.markAllBtn}>
            <CheckCheck size={15} style={{ marginRight: 6 }} />Mark All Read
          </button>
        )}
      </div>

      {error && (
        <div style={s.errorBanner}>
          <AlertCircle size={15} style={{ flexShrink: 0 }} /><span>{error}</span>
        </div>
      )}

      {notifs.length === 0 ? (
        <div style={s.emptyState}>
          <div style={s.emptyIcon}><BellOff size={32} color="#3030a0" /></div>
          <p style={s.emptyTitle}>No notifications yet</p>
          <p style={s.emptyText}>Payment reminders and system alerts will appear here.</p>
        </div>
      ) : (
        <div style={s.list}>
          {notifs.map((n) => (
            <div
              key={n.id}
              style={{
                ...s.notifCard,
                background: n.isRead ? "rgba(13,13,36,0.75)" : "rgba(124,58,237,0.08)",
                borderLeft: n.isRead ? "3px solid transparent" : "3px solid #a78bfa",
              }}
            >
              <div style={{
                ...s.notifIcon,
                background: n.isRead ? "rgba(255,255,255,0.04)" : "rgba(167,139,250,0.15)",
                color: n.isRead ? "#4040a0" : "#a78bfa",
              }}>
                <Bell size={18} />
              </div>

              <div style={s.notifBody}>
                <div style={s.notifTitleRow}>
                  <h3 style={{ ...s.notifTitle, color: n.isRead ? "#9090b0" : "#e0e0f8" }}>
                    {n.type ?? "Notification"}
                  </h3>
                  {!n.isRead && <span style={s.unreadDot} />}
                </div>
                <p style={s.notifMsg}>{n.message}</p>
                <span style={s.notifDate}>{formatDate(n.sentAt)}</span>
              </div>

              {!n.isRead && (
                <button
                  onClick={() => markRead(n.id)}
                  style={s.markBtn}
                  disabled={marking === n.id}
                  title="Mark as read"
                >
                  {marking === n.id ? <span style={s.spinner} /> : <CheckCheck size={15} />}
                </button>
              )}
            </div>
          ))}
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
  page:        { display: "flex", flexDirection: "column", gap: 20, maxWidth: 720 },
  headerRow:   { display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 },
  title:       { fontSize: "clamp(1.4rem,2.5vw,1.9rem)", fontWeight: 800, color: "#f0f0ff", marginBottom: 4, letterSpacing: "-0.02em" },
  subtitle:    { fontSize: 13, color: "#5050a0" },
  markAllBtn:  { display: "flex", alignItems: "center", background: "rgba(167,139,250,0.1)", border: "1px solid rgba(167,139,250,0.25)", color: "#a78bfa", padding: "9px 18px", borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: "inherit" },
  errorBanner: { display: "flex", alignItems: "center", gap: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#f87171" },
  list:        { display: "flex", flexDirection: "column", gap: 10 },
  notifCard:   { display: "flex", alignItems: "flex-start", gap: 14, border: "1px solid #1e1e3a", borderRadius: 14, padding: "16px 18px", backdropFilter: "blur(12px)", transition: "background 0.2s" },
  notifIcon:   { width: 40, height: 40, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  notifBody:   { flex: 1, display: "flex", flexDirection: "column", gap: 5 },
  notifTitleRow: { display: "flex", alignItems: "center", gap: 10 },
  notifTitle:  { fontSize: 14, fontWeight: 700 },
  unreadDot:   { width: 7, height: 7, borderRadius: "50%", background: "#a78bfa", boxShadow: "0 0 6px #a78bfa", flexShrink: 0 },
  notifMsg:    { fontSize: 13, color: "#6060a0", lineHeight: 1.6 },
  notifDate:   { fontSize: 11, color: "#3030a0" },
  markBtn:     { background: "rgba(167,139,250,0.1)", border: "1px solid rgba(167,139,250,0.2)", color: "#a78bfa", borderRadius: 8, padding: "7px 10px", cursor: "pointer", display: "flex", alignItems: "center", flexShrink: 0 },
  spinner:     { width: 14, height: 14, border: "2px solid rgba(167,139,250,0.3)", borderTop: "2px solid #a78bfa", borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" },
  emptyState:  { display: "flex", flexDirection: "column", alignItems: "center", padding: "60px 0", textAlign: "center" },
  emptyIcon:   { width: 72, height: 72, borderRadius: "50%", background: "rgba(255,255,255,0.03)", border: "1px solid #1e1e3a", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  emptyTitle:  { fontSize: 18, fontWeight: 700, color: "#4040a0", marginBottom: 8 },
  emptyText:   { fontSize: 14, color: "#3030a0", lineHeight: 1.7 },
};