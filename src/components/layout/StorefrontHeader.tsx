import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../../features/cart/CartContext";
import { useWishlist } from "../../hooks/useWishlist";
import { useAuth } from "../../hooks/useAuth";
import { listStorefrontCategories } from "../../services/api/products";
import BrandLogo from "./BrandLogo";

type StoreCategory = { name: string; slug: string };

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `pj-nav-link inline-flex items-center gap-1.5 py-2 text-[12px] font-medium tracking-[0.14em] transition-colors hover:text-[#8f6d3f] ${
    isActive ? "text-[#8f6d3f]" : "text-[#302d29]"
  }`;

export default function StorefrontHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const shopCloseTimeout = useRef<number | null>(null);
  const { itemCount } = useCart();
  const { ids: wishlistIds } = useWishlist();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const wishlistCount = wishlistIds.length;

  useEffect(() => {
    let active = true;
    listStorefrontCategories()
      .then((items) => {
        if (active) setCategories(items.map(({ name, slug }) => ({ name, slug })));
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => () => {
    if (shopCloseTimeout.current !== null) {
      window.clearTimeout(shopCloseTimeout.current);
    }
  }, []);

  function cancelShopClose() {
    if (shopCloseTimeout.current !== null) {
      window.clearTimeout(shopCloseTimeout.current);
      shopCloseTimeout.current = null;
    }
  }

  function openShopMenu() {
    cancelShopClose();
    setShopOpen(true);
  }

  function scheduleShopClose() {
    cancelShopClose();
    shopCloseTimeout.current = window.setTimeout(() => {
      setShopOpen(false);
      shopCloseTimeout.current = null;
    }, 180);
  }

  function closeMenus() {
    setMenuOpen(false);
    setShopOpen(false);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    setSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <>
      <div className="flex h-7 items-center justify-center bg-[#42191d] px-3 text-center text-[8px] font-medium tracking-[0.17em] text-[#f8f0e6] sm:h-8 sm:text-[9px]">
        COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹25,000
      </div>

      <header className="sticky top-0 z-50 border-b border-[#e9e0d6] bg-[#fbf8f3]">
        <div className="pj-container relative grid h-[68px] grid-cols-[1fr_auto_1fr] items-center sm:h-[74px]">
          <button
            aria-label="Open navigation menu"
            className="flex h-10 w-10 items-center justify-center justify-self-start text-[#302d29] lg:hidden"
            onClick={() => setMenuOpen(true)}
            type="button"
          >
            <Menu size={22} strokeWidth={1.4} />
          </button>

          <nav aria-label="Main navigation" className="pj-header-nav col-start-1 hidden items-center gap-4 lg:flex xl:gap-6">
            <div className="relative" onMouseEnter={openShopMenu} onMouseLeave={scheduleShopClose}>
              <button
                aria-expanded={shopOpen}
                className={`pj-nav-link inline-flex items-center gap-1.5 py-2 text-[12px] font-medium tracking-[0.14em] transition-colors hover:text-[#8f6d3f] ${shopOpen ? "text-[#8f6d3f]" : "text-[#302d29]"}`}
                onClick={() => setShopOpen((open) => !open)}
                type="button"
              >
                SHOP <ChevronDown className={`transition-transform duration-300 ${shopOpen ? "rotate-180" : ""}`} size={14} strokeWidth={1.5} />
              </button>
              {shopOpen && (
                <div className="pj-shop-dropdown absolute left-0 top-full z-50 min-w-48 border border-[#e9e0d6] bg-[#fbf8f3] py-2 shadow-lg" onMouseEnter={openShopMenu} onMouseLeave={scheduleShopClose}>
                  <Link
                    className="pj-shop-item block px-4 py-2.5 text-[10px] tracking-[0.12em] hover:bg-[#f3eee5]"
                    onClick={closeMenus}
                    to="/collections"
                  >
                    ALL JEWELLERY
                  </Link>
                  {categories.map((category) => (
                    <Link
                      className="pj-shop-item block px-4 py-2.5 text-[10px] tracking-[0.12em] hover:bg-[#f3eee5]"
                      key={category.slug}
                      onClick={closeMenus}
                      to={`/collections/${category.slug}`}
                    >
                      {category.name.toUpperCase()}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <NavLink className={navLinkClass} to="/collections">
              COLLECTIONS
            </NavLink>
            <NavLink className={navLinkClass} to="/collections/gifts">
              GIFTS
            </NavLink>
            <NavLink className={navLinkClass} to="/about">
              ABOUT
            </NavLink>
          </nav>

          <Link
            aria-label="Pandurang Jewellers home"
            className="pj-header-brand group absolute left-1/2 flex -translate-x-1/2 flex-col items-center justify-center text-[#541820] transition-transform duration-300 hover:scale-[1.04]"
            onClick={closeMenus}
            to="/"
          >
            <svg aria-hidden="true" viewBox="0 0 84 54" className="mb-0.5 h-[19px] w-[30px] text-[#b99a5b] transition-all duration-500 group-hover:-translate-y-1 group-hover:rotate-[-5deg] group-hover:scale-110 group-hover:drop-shadow-[0_3px_5px_rgba(143,109,63,0.35)] sm:h-[22px] sm:w-[34px]">
              <path d="M42 46c-2-12-2-25 0-39 2 14 2 27 0 39ZM39 43C27 35 20 26 16 15c12 5 20 14 23 28ZM45 43c12-8 19-17 23-28-12 5-20 14-23 28ZM36 45C23 45 13 40 5 31c12-2 23 2 32 12ZM48 45c13 0 23-5 31-14-12-2-23 2-32 12Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="pj-display text-[13px] leading-none tracking-[0.14em] transition-all duration-300 group-hover:text-[#8f6d3f] group-hover:tracking-[0.18em] sm:text-[20px] sm:tracking-[0.2em] sm:group-hover:tracking-[0.24em]">PANDURANG</span>
            <span className="mt-1 flex items-center gap-1.5 text-[6px] font-medium leading-none tracking-[0.45em] text-[#8f6d3f] transition-all duration-300 group-hover:tracking-[0.52em] sm:text-[7px] sm:tracking-[0.58em]">
              <span className="h-px w-3 bg-[#b99a5b] sm:w-4" />JEWELLERS<span className="h-px w-3 bg-[#b99a5b] sm:w-4" />
            </span>
          </Link>

          <div className="pj-header-actions col-start-3 flex items-center justify-self-end text-[#302d29]">
            <form aria-label="Search jewellery" className="hidden h-9 items-center overflow-hidden rounded-[10px] border border-[#d9d0c3] bg-white/75 transition-colors focus-within:border-[#b99a5b] lg:flex xl:w-[190px] lg:w-[145px]" onSubmit={submitSearch}>
              <input aria-label="Search jewellery" className="min-w-0 flex-1 bg-transparent px-3 text-[11px] outline-none placeholder:text-[#8b8278]" onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search jewellery" value={searchQuery} />
              <button aria-label="Submit search" className="flex h-full w-9 shrink-0 items-center justify-center text-[#541820] transition-colors hover:bg-[#f3eee5] hover:text-[#9a6c2b]" type="submit">
                <Search size={19} strokeWidth={1.5} />
              </button>
            </form>
            <button
              aria-expanded={searchOpen}
              aria-label={searchOpen ? "Close search" : "Open search"}
              className="pj-header-icon flex h-9 w-9 items-center justify-center transition-colors hover:text-[#8f6d3f] lg:hidden"
              onClick={() => setSearchOpen((open) => !open)}
              type="button"
            >
              {searchOpen ? <X size={21} strokeWidth={1.4} /> : <Search size={21} strokeWidth={1.4} />}
            </button>
            {!authLoading && (user ? (
              <Link
                aria-label="My profile"
                className="pj-header-icon flex h-10 w-10 items-center justify-center transition-colors hover:text-[#8f6d3f]"
                to="/account"
              >
                <UserRound size={21} strokeWidth={1.4} />
              </Link>
            ) : (
              <Link
                aria-label="Login"
                className="pj-header-icon mx-1 inline-flex h-9 items-center justify-center border-b border-transparent px-2 text-[10px] font-semibold tracking-[0.13em] transition-all hover:border-[#b99a5b] hover:text-[#8f6d3f] sm:text-[11px]"
                to="/login"
              >
                LOGIN
              </Link>
            ))}
            <Link
              aria-label={`Wishlist, ${wishlistCount} items`}
              className="pj-header-icon relative hidden h-10 w-10 items-center justify-center transition-colors hover:text-[#8f6d3f] sm:flex"
              to="/account/wishlist"
            >
              <Heart size={21} strokeWidth={1.4} />
              {wishlistCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#42191d] px-1 text-[8px] leading-none text-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>
            <Link
              aria-label={`Shopping bag, ${itemCount} items`}
              className="pj-header-icon relative flex h-9 w-9 items-center justify-center transition-colors hover:text-[#8f6d3f] sm:h-10 sm:w-10"
              to="/cart"
            >
              <ShoppingBag size={21} strokeWidth={1.4} />
              {itemCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#42191d] px-1 text-[8px] leading-none text-white">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </Link>
          </div>

          {searchOpen && (
            <form aria-label="Search jewellery" className="absolute left-0 right-0 top-full z-[60] flex overflow-hidden rounded-[10px] border border-[#e4dacb] bg-[#fbf8f3] p-2.5 shadow-lg lg:hidden" onSubmit={submitSearch}>
              <input autoFocus aria-label="Search jewellery" className="min-w-0 flex-1 rounded-l-[7px] border border-r-0 border-[#d9d0c3] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b99a5b]" onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search jewellery, e.g. rings" value={searchQuery} />
              <button aria-label="Submit search" className="flex w-11 items-center justify-center rounded-r-[7px] bg-[#541820] text-white transition-colors hover:bg-[#8f6d3f]" type="submit"><Search size={18} /></button>
            </form>
          )}
        </div>
      </header>

      {menuOpen && (
        <div
          className="pj-mobile-scrim fixed inset-0 z-[60] bg-[#211d19]/45 lg:hidden"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeMenus();
          }}
        >
          <aside
            aria-label="Mobile navigation"
            aria-modal="true"
            className="pj-mobile-drawer h-full w-[min(86%,360px)] overflow-y-auto bg-[#fbf8f3] p-6 shadow-xl"
            role="dialog"
          >
            <div className="mb-7 flex items-center justify-between border-b border-[#e9e0d6] pb-5">
              <Link className="pj-mobile-brand" onClick={closeMenus} to="/">
                <BrandLogo size="compact" />
              </Link>
              <button aria-label="Close navigation menu" className="p-2" onClick={closeMenus} type="button">
              <X size={21} strokeWidth={1.4} />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-col">
              <Link className="pj-nav-link border-b border-[#e9e0d6] py-4 text-[10px] tracking-[0.14em]" onClick={closeMenus} to="/collections">
                SHOP ALL
              </Link>
              {categories.map((category) => (
                <Link className="pj-nav-link border-b border-[#e9e0d6] py-4 text-[10px] tracking-[0.14em]" key={category.slug} onClick={closeMenus} to={`/collections/${category.slug}`}>
                  {category.name.toUpperCase()}
                </Link>
              ))}
              <Link className="pj-nav-link border-b border-[#e9e0d6] py-4 text-[10px] tracking-[0.14em]" onClick={closeMenus} to="/collections">
                COLLECTIONS
              </Link>
              <Link className="pj-nav-link border-b border-[#e9e0d6] py-4 text-[10px] tracking-[0.14em]" onClick={closeMenus} to="/collections/gifts">
                GIFTS
              </Link>
              <Link className="pj-nav-link border-b border-[#e9e0d6] py-4 text-[10px] tracking-[0.14em]" onClick={closeMenus} to="/about">
                ABOUT
              </Link>
              <Link className="pj-nav-link border-b border-[#e9e0d6] py-4 text-[10px] tracking-[0.14em]" onClick={closeMenus} to="/contact">
                CONTACT
              </Link>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Link className="border border-[#d9d0c3] px-3 py-3 text-center text-[9px] tracking-[0.1em]" onClick={closeMenus} to="/account">
                  MY ACCOUNT
                </Link>
                <Link className="border border-[#d9d0c3] px-3 py-3 text-center text-[9px] tracking-[0.1em]" onClick={closeMenus} to="/account/wishlist">
                  WISHLIST
                </Link>
              </div>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
