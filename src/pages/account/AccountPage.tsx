import { useEffect, useState, type ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronRight,
  CircleUserRound,
  Clock3,
  Gem,
  Heart,
  LogOut,
  MapPin,
  Package,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useAuth } from "../../features/auth/AuthContext";
import BrandLoadingState from "../../components/layout/BrandLoadingState";
import { listCustomerOrders } from "../../services/api/customerOrders";
import { listCustomerAddresses } from "../../services/api/customerAddresses";
import type { CustomerOrder } from "../../types/customerOrder";
import type { CustomerAddress } from "../../types/customerAddress";

const orderSteps = ["Order placed", "Confirmed", "Shipped", "Delivered"];

function orderStep(status: CustomerOrder["order_status"]) {
  if (status === "delivered") return 3;
  if (status === "shipped") return 2;
  if (status === "processing") return 1;
  if (status === "confirmed") return 1;
  return 0;
}

function Reveal({
  children,
  className = "",
  delay = 0,
  from = "bottom",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  from?: "bottom" | "left" | "right";
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const hiddenTransform = from === "left" ? "-translate-x-7" : from === "right" ? "translate-x-7" : "translate-y-7";

  return (
    <div
      style={{ transitionDelay: `${delay}ms` }}
      className={`${className} transform-gpu transition-[opacity,transform] duration-700 ease-[cubic-bezier(.2,.75,.25,1)] motion-reduce:transition-none ${visible ? "translate-y-0 translate-x-0 opacity-100" : `${hiddenTransform} opacity-0`}`}
    >
      {children}
    </div>
  );
}

export default function AccountPage() {
  const { user, profile, loading, signOut } = useAuth();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [accountLoading, setAccountLoading] = useState(true);
  const [accountError, setAccountError] = useState("");
  const [signOutError, setSignOutError] = useState("");

  useEffect(() => {
    if (!user) return;
    let active = true;
    setAccountLoading(true);
    setAccountError("");

    Promise.allSettled([listCustomerOrders(), listCustomerAddresses()]).then((results) => {
      if (!active) return;
      const [orderResult, addressResult] = results;
      if (orderResult.status === "fulfilled") setOrders(orderResult.value);
      if (addressResult.status === "fulfilled") setAddresses(addressResult.value);
      if (orderResult.status === "rejected" || addressResult.status === "rejected") {
        setAccountError("Some account details could not be loaded. Please refresh in a moment.");
      }
      setAccountLoading(false);
    });

    return () => { active = false; };
  }, [user]);

  if (loading) {
    return (
      <main className="pj-container">
        <BrandLoadingState label="Preparing your account" variant="page" />
      </main>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const latestOrder = orders[0];
  const defaultAddress = addresses.find((address) => address.is_default) ?? addresses[0];
  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || "there";
  const activeStep = latestOrder ? orderStep(latestOrder.order_status) : -1;
  const cancelled = latestOrder?.order_status === "cancelled";
  const latestItem = latestOrder?.order_items?.[0];
  const itemCount = latestOrder?.order_items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) ?? 0;

  async function handleSignOut() {
    const result = await signOut();
    if (result.error) setSignOutError(result.error);
  }

  const accountLinks = [
    { label: "Account overview", to: "/account", Icon: UserRound, active: true },
    { label: "My orders", to: "/account/orders", Icon: Package, active: false },
    { label: "Addresses", to: "/account/addresses", Icon: MapPin, active: false },
    { label: "Wishlist", to: "/account/wishlist", Icon: Heart, active: false },
  ];

  return (
    <main className="pj-container min-h-[60vh] py-6 sm:py-8 lg:py-10">
      <Reveal>
        <section className="group relative isolate min-h-[154px] overflow-hidden bg-[#4b111d] px-6 py-7 text-white shadow-[0_18px_48px_rgba(73,19,30,0.12)] sm:min-h-[174px] sm:px-10 sm:py-8 lg:min-h-[184px] lg:px-14">
          <img src="/images/account-member-banner.webp" alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover object-center transition-transform duration-1000 group-hover:scale-[1.035] motion-reduce:transition-none" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#4b111d]/20 via-[#4b111d]/5 to-transparent" />
          <div className="relative max-w-[62%] sm:max-w-[56%]">
            <p className="flex items-center gap-2 text-[9px] font-medium tracking-[0.28em] text-[#e0c98d] sm:text-[10px]">
              <Sparkles size={13} strokeWidth={1.5} /> PANDURANG MEMBER
            </p>
            <h1 className="pj-display mt-4 text-3xl leading-tight text-[#fffaf1] sm:text-4xl lg:text-5xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-3 max-w-xl text-xs leading-6 text-white/75 sm:text-sm">
              Your Pandurang account, for a more personal jewellery experience.
            </p>
            <div className="mt-5 h-px w-14 bg-[#c7a45f] transition-all duration-500 group-hover:w-24" />
          </div>
        </section>
      </Reveal>

      <div className="mt-6 grid gap-7 lg:mt-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10">
        <Reveal delay={90} from="left">
          <aside className="h-full border-b border-[#e7dfd3] pb-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
            <p className="mb-3 px-3 text-[9px] tracking-[0.2em] text-[#9a8054]">MY ACCOUNT</p>
            <nav aria-label="Account navigation" className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
              {accountLinks.map(({ label, to, Icon, active }, index) => (
                <Link
                  key={label}
                  to={to}
                  style={{ transitionDelay: `${index * 35}ms` }}
                  className={`group/link relative flex min-h-11 items-center gap-3 overflow-hidden px-3 py-3 text-[11px] transition-all duration-300 hover:translate-x-1 hover:bg-[#f4efe6] hover:text-[#5b1624] ${active ? "bg-[#f2ede4] font-medium text-[#561522]" : "text-[#615d55]"}`}
                >
                  {active && <span className="absolute inset-y-0 left-0 w-[2px] bg-[#641b2a]" />}
                  <Icon size={16} strokeWidth={1.5} className="shrink-0 text-[#a0834d] transition-transform duration-300 group-hover/link:scale-110" />
                  <span>{label}</span>
                  <ChevronRight size={13} className="ml-auto opacity-0 transition-all duration-300 group-hover/link:translate-x-0.5 group-hover/link:opacity-70" />
                </Link>
              ))}
            </nav>
            <div className="mt-4 border-t border-[#e7dfd3] pt-3 lg:mt-6">
              <button
                type="button"
                onClick={handleSignOut}
                className="group flex min-h-11 w-full items-center gap-3 px-3 py-3 text-left text-[11px] text-[#625d55] transition-all duration-300 hover:translate-x-1 hover:bg-[#f4efe6] hover:text-[#651b2a]"
              >
                <LogOut size={16} strokeWidth={1.5} className="text-[#a0834d] transition-transform duration-300 group-hover:-translate-x-0.5" />
                Sign out
                <ArrowRight size={13} className="ml-auto opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-70" />
              </button>
              {signOutError && <p role="alert" className="px-3 pt-2 text-[10px] text-red-700">{signOutError}</p>}
            </div>
          </aside>
        </Reveal>

        <section className="min-w-0 space-y-6 sm:space-y-7">
          <Reveal delay={150} from="right">
            <header className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[9px] font-medium tracking-[0.23em] text-[#927546]">RECENT ORDER</p>
                <h2 className="pj-display mt-1 text-2xl text-[#302d29] sm:text-3xl">Your latest order</h2>
              </div>
              <Link to="/account/orders" className="group inline-flex items-center gap-2 pb-1 text-[10px] text-[#5f1725] transition-colors hover:text-[#9b7040] sm:text-xs">
                View all orders <ChevronRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </header>

            {accountError && (
              <p role="status" className="mt-4 border border-[#e7dfd3] bg-[#f7f2e9] px-4 py-3 text-xs text-[#776b58]">{accountError}</p>
            )}

            {accountLoading ? (
              <div className="mt-4 border border-[#e8e0d4] bg-white/60">
                <BrandLoadingState label="Loading order updates" variant="inline" />
              </div>
            ) : latestOrder ? (
              <article className="group/order mt-4 border border-[#e8e0d4] bg-white/65 p-4 shadow-[0_8px_24px_rgba(52,39,24,0.025)] transition-all duration-300 hover:-translate-y-1 hover:border-[#cbb581] hover:bg-white hover:shadow-[0_16px_35px_rgba(52,39,24,0.08)] sm:p-6">
                <div className="grid gap-5 sm:grid-cols-[150px_minmax(0,1fr)] sm:items-center sm:gap-7">
                  <div className="group/thumb relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_42%,#fffdf8_0%,#f3eadb_70%,#e9dcc4_100%)] text-[#9f7d40] transition-all duration-500 group-hover/order:shadow-inner sm:aspect-square">
                    <div className="absolute inset-3 border border-[#c7a45f]/35 transition-all duration-500 group-hover/order:inset-2" />
                    <Gem size={42} strokeWidth={1.15} className="relative transition-transform duration-500 group-hover/order:scale-110 group-hover/order:rotate-3 sm:h-12 sm:w-12" />
                    <span className="absolute bottom-2 left-2 bg-[#fbf8f0]/90 px-2 py-1 text-[7px] tracking-[0.16em] text-[#7c6842]">MADE WITH CARE</span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[9px] tracking-[0.15em] text-[#8d7955]">ORDER {latestOrder.order_number}</p>
                        <p className="mt-1 text-sm font-medium text-[#302d29]">{latestItem?.product_name_snapshot ?? latestItem?.product_name ?? "Your jewellery selection"}</p>
                        <p className="mt-1 text-[10px] text-[#777168]">
                          {itemCount} {itemCount === 1 ? "piece" : "pieces"}
                          {(latestOrder.placed_at || latestOrder.created_at) && ` · Placed ${new Date(latestOrder.placed_at ?? latestOrder.created_at!).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}
                        </p>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[9px] capitalize ${cancelled ? "bg-red-50 text-red-800" : "bg-[#f4eddd] text-[#6f5529]"}`}>
                        {cancelled ? <Clock3 size={12} /> : <span className="h-1.5 w-1.5 rounded-full bg-[#9b7a3c]" />}
                        {latestOrder.order_status.replaceAll("_", " ")}
                      </span>
                    </div>

                    {cancelled ? (
                      <p className="mt-5 border-t border-[#eee8de] pt-4 text-xs text-[#777168]">This order was cancelled. Visit order details for more information.</p>
                    ) : (
                      <div className="mt-7">
                        <div className="relative grid grid-cols-4 gap-1">
                          <div className="absolute left-[7%] right-[7%] top-[5px] h-px bg-[#e1d7c5]" />
                          <div className="absolute left-[7%] top-[5px] h-px bg-[#9d7a3b] transition-all duration-700" style={{ width: `${(Math.max(activeStep, 0) / 3) * 86}%` }} />
                          {orderSteps.map((step, index) => (
                            <div key={step} className="relative z-10 flex flex-col items-center text-center">
                              <span className={`flex h-[11px] w-[11px] items-center justify-center rounded-full border transition-all duration-500 ${index <= activeStep ? "border-[#6a1b2a] bg-[#6a1b2a] text-white shadow-[0_0_0_4px_rgba(106,27,42,0.08)]" : "border-[#c9bea9] bg-[#fffdf9]"}`}>
                                {index < activeStep && <Check size={7} strokeWidth={3} />}
                              </span>
                              <span className={`mt-2 text-[8px] leading-4 sm:text-[9px] ${index === activeStep ? "font-semibold text-[#5b1624]" : "text-[#777168]"}`}>{step}</span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee8de] pt-3">
                          <p className="text-[10px] text-[#777168]">{latestOrder.order_status === "delivered" ? "Your order has been delivered." : latestOrder.order_status === "shipped" ? "Your order is on its way." : "We’ll keep you updated as your order progresses."}</p>
                          <Link to={`/account/orders/${latestOrder.id}`} className="group/detail inline-flex items-center gap-1.5 text-[9px] font-medium tracking-[0.08em] text-[#641b2a] transition-colors hover:text-[#9b7040]">
                            ORDER DETAILS <ArrowRight size={13} className="transition-transform duration-300 group-hover/detail:translate-x-1" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ) : (
              <div className="group/empty mt-4 flex flex-col items-start gap-4 border border-[#e8e0d4] bg-white/65 px-5 py-6 transition-all duration-300 hover:border-[#cbb581] hover:bg-white sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3eee5] text-[#9b7a3c] transition-transform duration-300 group-hover/empty:scale-110"><PackageCheck size={21} strokeWidth={1.4} /></span>
                  <div><p className="text-sm font-medium">Your jewellery journey starts here</p><p className="mt-1 text-xs text-[#777168]">Confirmed purchases will appear here with delivery updates.</p></div>
                </div>
                <Link to="/collections" className="group/cta inline-flex items-center gap-2 border-b border-[#b9915b] pb-1 text-[9px] font-medium tracking-[0.12em] text-[#5c1724] transition-colors hover:text-[#9b7040]">EXPLORE COLLECTIONS <ArrowRight size={13} className="transition-transform duration-300 group-hover/cta:translate-x-1" /></Link>
              </div>
            )}
          </Reveal>

          <Reveal delay={250}>
            <div className="grid overflow-hidden border border-[#e8e0d4] bg-[#fffdf9]/70 sm:grid-cols-2">
              <Link to="/account/addresses" className="group/shortcut flex min-h-[94px] items-center gap-4 p-4 transition-all duration-300 hover:bg-[#f6f0e6] sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d8c69e] text-[#947545] transition-all duration-300 group-hover/shortcut:scale-110 group-hover/shortcut:bg-[#641b2a] group-hover/shortcut:text-white"><MapPin size={17} strokeWidth={1.4} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[9px] font-semibold tracking-[0.16em] text-[#5b1624]">SAVED ADDRESS</span>
                  <span className="mt-1 block truncate text-[10px] text-[#777168]">{defaultAddress ? `${defaultAddress.label} · ${defaultAddress.city}, ${defaultAddress.state}` : "Add your delivery address"}</span>
                </span>
                <span className="hidden items-center gap-1 text-[9px] text-[#777168] transition-colors group-hover/shortcut:text-[#5b1624] sm:flex">Manage <ChevronRight size={13} className="transition-transform duration-300 group-hover/shortcut:translate-x-1" /></span>
              </Link>
              <div className="group/profile flex min-h-[94px] items-center gap-4 border-t border-[#e8e0d4] p-4 transition-all duration-300 hover:bg-[#f6f0e6] sm:border-l sm:border-t-0 sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d8c69e] text-[#947545] transition-all duration-300 group-hover/profile:scale-110 group-hover/profile:bg-[#641b2a] group-hover/profile:text-white"><CircleUserRound size={18} strokeWidth={1.4} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[9px] font-semibold tracking-[0.16em] text-[#5b1624]">PROFILE DETAILS</span>
                  <span className="mt-1 block truncate text-[10px] text-[#777168]">{user.email || profile?.full_name || "Your account information"}</span>
                  {profile?.phone && <span className="mt-0.5 block text-[9px] text-[#898173]">{profile.phone}</span>}
                </span>
                <UserRound size={15} className="hidden text-[#a0834d] transition-transform duration-300 group-hover/profile:translate-x-0.5 sm:block" />
              </div>
            </div>
          </Reveal>

          <Reveal delay={330}>
            <div className="flex flex-col gap-3 border-l-2 border-[#b9915b] bg-[#f5f0e7]/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex items-center gap-3">
                <ShieldCheck size={17} strokeWidth={1.4} className="shrink-0 text-[#957644]" />
                <p className="text-[10px] leading-5 text-[#777168]">Your account details are private and protected. Need help with an order?</p>
              </div>
              <Link to="/contact" className="group/help inline-flex shrink-0 items-center gap-1.5 text-[9px] font-medium tracking-[0.1em] text-[#5b1624] transition-colors hover:text-[#9b7040]">CONTACT OUR TEAM <ArrowRight size={12} className="transition-transform duration-300 group-hover/help:translate-x-1" /></Link>
            </div>
          </Reveal>
        </section>
      </div>
    </main>
  );
}
