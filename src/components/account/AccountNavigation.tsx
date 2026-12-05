import { NavLink } from "react-router";
import { Heart, MapPin, PackageCheck, UserRound } from "lucide-react";

const links = [
  { to: "/account", label: "Overview", icon: UserRound, end: true },
  { to: "/account/orders", label: "My orders", icon: PackageCheck, end: false },
  { to: "/account/addresses", label: "Addresses", icon: MapPin, end: false },
  { to: "/account/wishlist", label: "Wishlist", icon: Heart, end: false },
];

export default function AccountNavigation() {
  return (
    <nav aria-label="Account" className="-mx-1 flex overflow-x-auto border-b border-[#e5ddcf] px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {links.map(({ to, label, icon: Icon, end }, index) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          style={{ transitionDelay: `${index * 35}ms` }}
          className={({ isActive }) => `group/tab relative inline-flex min-h-12 shrink-0 items-center gap-2.5 px-4 text-[10px] transition-all duration-300 hover:bg-[#f5f0e7] sm:px-6 sm:text-[11px] ${isActive ? "font-medium text-[#5b1624]" : "text-[#777168] hover:text-[#5b1624]"}`}
        >
          {({ isActive }) => (
            <>
              <Icon size={15} strokeWidth={1.5} className={`transition-transform duration-300 group-hover/tab:scale-110 ${isActive ? "text-[#927546]" : "text-[#9b8864]"}`} />
              <span>{label}</span>
              <span className={`absolute inset-x-3 bottom-0 h-[2px] origin-left bg-[#641b2a] transition-transform duration-300 sm:inset-x-5 ${isActive ? "scale-x-100" : "scale-x-0 group-hover/tab:scale-x-100"}`} />
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
