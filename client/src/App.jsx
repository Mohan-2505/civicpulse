import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { SplashScreen } from "./components/SplashScreen";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ReportIssuePage } from "./pages/ReportIssuePage";
import { MyComplaintsPage } from "./pages/MyComplaintsPage";
import { ComplaintDetailPage } from "./pages/ComplaintDetailPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { EscalatePage } from "./pages/EscalatePage";

function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <SplashScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  const { loading } = useAuth();
  if (loading) return <SplashScreen />;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage isAdminLogin={false} />} />
          <Route path="/admin-login" element={<LoginPage isAdminLogin={true} />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/report"
            element={
              <ProtectedRoute roles={["citizen"]}>
                <ReportIssuePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-complaints"
            element={
              <ProtectedRoute roles={["citizen"]}>
                <MyComplaintsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/escalate"
            element={
              <ProtectedRoute roles={["citizen"]}>
                <EscalatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaints/:id"
            element={
              <ProtectedRoute roles={["citizen", "admin", "super_admin"]}>
                <ComplaintDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["admin", "super_admin"]}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
