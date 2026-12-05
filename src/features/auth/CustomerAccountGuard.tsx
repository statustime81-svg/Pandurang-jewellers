import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function CustomerAccountGuard() {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading || (user && !profile)) {
    return <main className="flex min-h-[55vh] items-center justify-center text-sm text-[#777168]">Checking your account…</main>;
  }

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (profile?.role === "admin") return <Navigate to="/admin/dashboard" replace />;
  if (profile?.role === "staff") return <Navigate to="/staff" replace />;
  if (!profile?.is_active) return <Navigate to="/login" replace />;

  return <Outlet />;
}
