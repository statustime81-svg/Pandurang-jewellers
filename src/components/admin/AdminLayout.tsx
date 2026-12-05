import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";

export default function AdminLayout() {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center bg-[#fbf9f5] text-sm text-[#777168]"><div className="flex flex-col items-center gap-4"><span className="h-10 w-10 animate-pulse rounded-full border border-[#b9915b] bg-[#f3eee5]"/><span>Checking administrator access…</span></div></main>;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname === "/admin" ? "/admin/dashboard" : location.pathname }} />;
  }

  if (!profile) {
    return <main className="flex min-h-screen items-center justify-center bg-[#fbf9f5] text-sm text-[#777168]"><div className="flex flex-col items-center gap-4"><span className="h-10 w-10 animate-pulse rounded-full border border-[#b9915b] bg-[#f3eee5]"/><span>Checking administrator access…</span></div></main>;
  }

  if (profile.role === "customer") return <Navigate to="/account" replace />;
  if (profile.role === "staff") return <Navigate to="/staff" replace />;
  if (!profile.is_active || profile.role !== "admin") return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen bg-[#fbf9f5] text-[#302d29] lg:flex">
      <AdminSidebar />
      <div className="min-w-0 flex-1">
        <AdminHeader />
        <div className="mx-auto w-full max-w-[1720px] p-4 sm:p-7 xl:p-9"><Outlet /></div>
      </div>
    </div>
  );
}
