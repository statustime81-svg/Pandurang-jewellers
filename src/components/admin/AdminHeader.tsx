import { ChevronRight, LogOut, ShieldCheck } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

const pageTitles: Record<string, string> = {
  dashboard: "Store overview", products: "Products", categories: "Categories", inventory: "Inventory",
  orders: "Orders", inquiries: "Customer enquiries", refunds: "Refunds", pricing: "Jewellery pricing",
  staff: "Staff accounts", reports: "Reports", media: "Media library", banners: "Hero banners",
  testimonials: "Testimonials", reviews: "Product reviews", content: "Content pages", settings: "Store settings",
};

export default function AdminHeader() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const section = location.pathname.split("/").filter(Boolean).at(-1) ?? "dashboard";
  const title = pageTitles[section] ?? "Store administration";

  async function handleSignOut() {
    await signOut();
    navigate("/admin/login", { replace: true });
  }

  return (
    <header className="sticky top-[108px] z-30 flex min-h-[66px] items-center justify-between gap-3 border-b border-[#e8e0d4] bg-[#fffdf9]/95 px-4 shadow-[0_5px_18px_rgba(68,40,30,0.045)] backdrop-blur sm:px-7 lg:top-0 lg:min-h-[78px] lg:px-9">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-[9px] tracking-[0.14em] text-[#93856d]"><span>PANDURANG JEWELLERS</span><ChevronRight size={11} /><span className="truncate text-[#8f6d3f]">ADMINISTRATION</span></p>
        <p className="mt-1 truncate font-[Georgia,serif] text-lg text-[#5f1725] sm:text-xl">{title}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
        <div className="hidden max-w-[230px] text-right sm:block"><p className="truncate text-xs font-medium text-[#302d29]">{profile?.full_name || user?.email}</p><p className="mt-1 inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.12em] text-[#8f6d3f]"><ShieldCheck size={11} /> Administrator</p></div>
        <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-2 rounded-lg border border-[#d9d0c3] px-3 py-2.5 text-[9px] font-semibold tracking-[0.1em] text-[#5f1725] transition hover:border-[#5f1725] hover:bg-[#5f1725] hover:text-white sm:px-4"><LogOut size={14} /><span className="hidden sm:inline">SIGN OUT</span></button>
      </div>
    </header>
  );
}
