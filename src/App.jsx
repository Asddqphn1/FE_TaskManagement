import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Toaster } from "react-hot-toast";
import LockScreen from "./components/LockScreen";

// Import Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import DashboardAdmin from "./pages/DashboardAdmin";
import DashboardManager from "./pages/DashboardManager";
import DashboardMember from "./pages/DashboardMember";
import AdminPanel from "./pages/AdminPanel";

// Import Error Pages
import Forbidden from "./pages/Forbidden";
import NotFound from "./pages/NotFound";

// --- GUARD COMPONENTS ---

const ProtectedRoute = ({ children, allowedRoles }) => {
  // Sekarang isAuthenticated SUDAH ADA di useAuth(), jadi tidak akan error lagi
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" />;

  // Cek Role Access
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Forbidden />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  // Jika sudah login, tendang ke dashboard (jangan biarkan masuk login page lagi)
  return isAuthenticated ? <Navigate to="/dashboard" /> : children;
};

// --- MAIN CONTENT ---
function MainContent() {
  const { user, isLocked } = useAuth();

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

      {/* Lock Screen Overlay */}
      {user && isLocked && <LockScreen />}

      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<Home />} />

        {/* Auth Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* Dashboard Dispatcher (Semua Role Bisa Akses) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Dashboard Spesifik (Role Based) */}
        <Route
          path="/dashboard-admin"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <DashboardAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard-manager"
          element={
            <ProtectedRoute allowedRoles={["Manager"]}>
              <DashboardManager />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard-member"
          element={
            <ProtectedRoute allowedRoles={["Member"]}>
              <DashboardMember />
            </ProtectedRoute>
          }
        />

        {/* Admin Panel */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <AdminPanel />
            </ProtectedRoute>
          }
        />

        {/* Error Pages */}
        <Route path="/403" element={<Forbidden />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

// --- ROOT APP ---
export default function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}
