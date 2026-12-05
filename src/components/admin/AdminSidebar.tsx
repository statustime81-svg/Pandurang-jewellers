import { ArrowLeft, BarChart3, Boxes, Coins, FileText, Gem, Image as ImageIcon, Images, LayoutDashboard, MessageCircle, MessageSquareQuote, Package, RotateCcw, ShieldCheck, ShoppingBag, SlidersHorizontal, Star, Tags, UsersRound } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

const links = [
  { label: "Overview", to: "/admin/dashboard", icon: LayoutDashboard, end: true },
  { label: "Products", to: "/admin/products", icon: Package },
  { label: "Categories", to: "/admin/categories", icon: Tags },
  { label: "Inventory", to: "/admin/inventory", icon: Boxes },
  { label: "Orders", to: "/admin/orders", icon: ShoppingBag },
  { label: "Enquiries", to: "/admin/inquiries", icon: MessageCircle },
  { label: "Refunds", to: "/admin/refunds", icon: RotateCcw },
  { label: "Jewellery pricing", to: "/admin/pricing", icon: Coins },
  { label: "Staff accounts", to: "/admin/staff", icon: UsersRound },
  { label: "Reports", to: "/admin/reports", icon: BarChart3 },
  { label: "Media library", to: "/admin/media", icon: Images },
  { label: "Banners", to: "/admin/banners", icon: ImageIcon },
  { label: "Testimonials", to: "/admin/testimonials", icon: MessageSquareQuote },
  { label: "Product reviews", to: "/admin/reviews", icon: Star },
  { label: "Content pages", to: "/admin/content", icon: FileText },
  { label: "Store settings", to: "/admin/settings", icon: SlidersHorizontal },
];

export default function AdminSidebar() {
  return (
    <aside className="sticky top-0 z-40 flex w-full shrink-0 flex-col border-b border-[#7d3540] bg-[#5f1725] text-[#fffaf1] shadow-[0_8px_24px_rgba(75,26,32,0.12)] lg:sticky lg:top-0 lg:h-screen lg:w-[258px] lg:self-start lg:border-b-0 lg:border-r">
      <Link to="/admin/dashboard" className="flex h-14 shrink-0 items-center gap-3 border-b border-white/10 px-4 sm:px-6 lg:h-[78px]">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d9bd80] text-[#5f1725]"><Gem size={17} strokeWidth={1.7} /></span>
        <span><span className="block text-[11px] font-semibold tracking-[0.18em]">PANDURANG</span><span className="mt-1 block text-[8px] tracking-[0.22em] text-white/65">JEWELLERS · ADMIN</span></span>
        <span className="ml-auto hidden items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 text-[8px] tracking-[0.1em] text-[#ecd8ad] lg:inline-flex"><ShieldCheck size={11} /> SECURE</span>
      </Link>
      <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto overscroll-x-contain px-2 py-2 [scrollbar-width:thin] [scrollbar-color:#a26e66_transparent] lg:flex-1 lg:flex-col lg:gap-0.5 lg:overflow-x-hidden lg:overflow-y-auto lg:px-3 lg:py-4">
        {links.map(({ label, to, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => "flex min-h-9 shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-[10px] transition-all duration-200 sm:text-[11px] lg:min-h-10 lg:gap-3 lg:px-3 lg:text-xs " + (isActive ? "bg-[#f8f1e6] font-semibold text-[#5f1725] shadow-sm" : "text-[#f7eee6]/80 hover:bg-white/10 hover:text-white")}>
            <Icon size={15} strokeWidth={1.7} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="hidden border-t border-white/10 p-4 lg:block"><Link to="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-[9px] tracking-[0.13em] text-white/65 transition hover:bg-white/10 hover:text-[#ecd8ad]"><ArrowLeft size={14} /> VIEW STOREFRONT</Link></div>
    </aside>
  );
}
