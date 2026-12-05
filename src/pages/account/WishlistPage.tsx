import { ArrowRight, Heart, X } from "lucide-react";
import { Link } from "react-router-dom";
import { formatPrice, products } from "../../features/products/demoData";
import { useWishlist } from "../../hooks/useWishlist";
import AccountPageLayout from "../../components/account/AccountPageLayout";
import { AccountEntrance } from "../../components/account/AccountPageHeader";

export default function WishlistPage() {
  const { ids, toggle } = useWishlist();
  const savedProducts = products.filter((product) => ids.includes(product.id));

  return (
    <AccountPageLayout title="Your wishlist" description="A personal collection of the pieces you love. Your saved jewellery is ready whenever you are.">
      <div className="mb-4 flex items-center justify-between border-b border-[#e8e0d4] pb-3">
        <p className="text-[9px] tracking-[0.15em] text-[#8a7d65]">YOUR SAVED PIECES</p>
        <span className="text-[10px] text-[#777168]">{savedProducts.length} {savedProducts.length === 1 ? "piece" : "pieces"}</span>
      </div>

      {savedProducts.length === 0 ? (
        <AccountEntrance>
          <div className="group/empty relative overflow-hidden border border-[#e8e0d4] bg-[linear-gradient(115deg,#fffdf9,#f5f0e7)] px-6 py-10 sm:px-10 sm:py-12">
            <span className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-[#d6c49c]/40 transition-transform duration-700 group-hover/empty:scale-110" />
            <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4 sm:gap-5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#d9c89f] bg-white/60 text-[#8e7142] transition-all duration-300 group-hover/empty:scale-105 group-hover/empty:bg-[#641b2a] group-hover/empty:text-white"><Heart size={23} strokeWidth={1.35} /></span>
                <div>
                  <p className="text-[9px] tracking-[0.18em] text-[#8c7146]">A LITTLE SPACE FOR WHAT YOU LOVE</p>
                  <h3 className="pj-display mt-2 text-2xl text-[#511521]">Your wishlist is waiting</h3>
                  <p className="mt-2 max-w-lg text-xs leading-5 text-[#777168]">Save a piece from any collection by tapping its heart, and it will be kept here for you.</p>
                </div>
              </div>
              <Link to="/collections" className="group/link inline-flex shrink-0 items-center gap-2 bg-[#641b2a] px-5 py-3 text-[9px] font-medium tracking-[0.12em] text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#4b111d] hover:shadow-[0_8px_20px_rgba(73,19,30,0.18)]">
                EXPLORE JEWELLERY <ArrowRight size={13} className="transition-transform duration-300 group-hover/link:translate-x-1" />
              </Link>
            </div>
          </div>
        </AccountEntrance>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
          {savedProducts.map((product, index) => (
            <AccountEntrance key={product.id} delay={index * 55}>
              <article className="group/product min-w-0">
                <Link to={`/product/${product.slug}`} className="relative block overflow-hidden bg-[#f3eee5]">
                  <img alt={product.name} className="aspect-[0.82] w-full object-cover transition-transform duration-700 ease-out group-hover/product:scale-[1.045]" src={product.image} />
                  <span className="absolute left-3 top-3 bg-[#fbf8f1]/90 px-2 py-1 text-[7px] tracking-[0.13em] text-[#735f3f]">SAVED FOR YOU</span>
                  <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#fbf8f1] text-[#641b2a] shadow-sm transition-all duration-300 group-hover/product:scale-110 group-hover/product:bg-[#641b2a] group-hover/product:text-white"><ArrowRight size={15} /></span>
                </Link>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="pj-display truncate text-base text-[#302d29] transition-colors group-hover/product:text-[#641b2a] sm:text-lg">{product.name}</h3>
                    <p className="mt-1 text-[9px] text-[#8a7d65]">{product.material}{product.purity ? ` · ${product.purity}` : ""}</p>
                    <p className="mt-1 text-xs font-medium text-[#302d29]">{formatPrice(product.price)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggle(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="group/remove flex h-8 w-8 shrink-0 items-center justify-center border border-[#e8e0d4] text-[#7d6a4b] transition-all duration-300 hover:border-[#641b2a] hover:bg-[#641b2a] hover:text-white"
                  >
                    <X size={14} className="transition-transform duration-300 group-hover/remove:rotate-90" />
                  </button>
                </div>
              </article>
            </AccountEntrance>
          ))}
        </div>
      )}
    </AccountPageLayout>
  );
}
