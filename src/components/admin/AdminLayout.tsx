import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";

export default function AdminLayout() {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading || (user && !profile)) {
    return <main className="flex min-h-screen items-center justify-center bg-[#f7f6f2] text-sm text-[#777168]">Checking administrator access...</main>;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (!profile?.is_active || profile.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f6f2] p-6">
        <section className="max-w-md border border-[#e7e2d9] bg-white p-8 text-center">
          <h1 className="pj-display text-3xl">Admin access required</h1>
          <p className="mt-3 text-sm leading-6 text-[#777168]">This account does not have the administrator role. Ask the store owner to grant access.</p>
          <a href="/" className="mt-6 inline-block border-b border-[#b9915b] pb-1 text-xs">RETURN TO STORE</a>
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f6f2] lg:flex">
      <AdminSidebar />
      <div className="min-w-0 flex-1">
        <AdminHeader />
        <div className="p-5 sm:p-8"><Outlet /></div>
      </div>
    </div>
  );
}
