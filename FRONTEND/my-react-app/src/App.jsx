import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// ── Landing (public, share LandingLayout) ──
import LandingLayout from "./Landing/LandingLayout";
import Home          from "./Landing/Home";
import Features      from "./Landing/Features";
import HowItWorks    from "./Landing/HowItWorks";
import Contact       from "./Landing/Contact";

// ── Auth ──
import Login          from "./Auth/Login";
import Register       from "./Auth/Register";
import ForgotPassword from "./Auth/ForgotPassword";

// ── Dashboard ──
import DashboardLayout from "./Dashboard/DashboardLayout";
import UserDashboard   from "./Dashboard/UserDashboard";
import AddDebt         from "./Dashboard/AddDebt";
import ManageDebts     from "./Dashboard/ManageDebts";
import Strategy        from "./Dashboard/Strategy";
import Analytics       from "./Dashboard/Analytics";
import Notifications   from "./Dashboard/Notifications";
import Profile         from "./Dashboard/Profile";

// ─────────────────────────────────────────────────────────────────
//  PrivateRoute — reads sessionStorage because Login.jsx and
//  Register.jsx both write to sessionStorage (not localStorage).
//  No React context needed — keeps it simple and consistent.
// ─────────────────────────────────────────────────────────────────
function PrivateRoute({ children }) {
  const token = sessionStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

// ─────────────────────────────────────────────────────────────────
//  PublicOnlyRoute — redirect logged-in users away from auth pages
// ─────────────────────────────────────────────────────────────────
function PublicOnlyRoute({ children }) {
  const token = sessionStorage.getItem("token");
  return token ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <BrowserRouter>
      {/* Global keyframe for spinner animation used in every page */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <Routes>

        {/* ── Public landing pages — share Navbar + Footer via LandingLayout ── */}
        <Route element={<LandingLayout />}>
          <Route path="/"             element={<Home />} />
          <Route path="/features"     element={<Features />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/contact"      element={<Contact />} />
        </Route>

        {/* ── Auth pages — no layout, standalone ── */}
        <Route path="/login"    element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
        <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* ── Protected Dashboard ── */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardLayout />
            </PrivateRoute>
          }
        >
          <Route index                element={<UserDashboard />} />
          <Route path="add-debt"      element={<AddDebt />} />
          <Route path="manage-debts"  element={<ManageDebts />} />
          <Route path="strategy"      element={<Strategy />} />
          <Route path="analytics"     element={<Analytics />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="profile"       element={<Profile />} />
        </Route>

        {/* ── 404 fallback ── */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}
