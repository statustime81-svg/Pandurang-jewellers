import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  BadgeCheck,
  CreditCard,
  Heart,
  Headphones,
  Minus,
  Plus,
  Star,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../features/cart/CartContext";
import { categories as demoCategories, formatPrice } from "../../features/products/demoData";
import { demoProducts } from "../../data/demo/products";
import { useWishlist } from "../../hooks/useWishlist";
import { getHomepageContent, type PublicBanner, type PublicTestimonial } from "../../features/cms/publicCms";
import { listStorefrontCategories, listStorefrontProducts } from "../../services/api/products";
import { submitContactInquiry } from "../../services/api/contactInquiries";
import type { Product } from "../../types/product";

type HomeCategory = { name: string; slug: string; image: string };
type HeroSlide = {
  id: string;
  desktop_image_url: string;
  mobile_image_url: string | null;
  eyebrow: string;
  headline: string;
  tagline?: string;
  subtitle: string;
  cta_label: string;
  cta_url: string;
};

const benefits = [
  { title: "Hallmarked jewellery", detail: "Quality you can trust", icon: BadgeCheck },
  { title: "Free & fast shipping", detail: "Carefully packed to your door", icon: Truck },
  { title: "Secure payments", detail: "Safe checkout every time", icon: CreditCard },
  { title: "Dedicated support", detail: "Here when you need us", icon: Headphones },
];

const demoTestimonials: PublicTestimonial[] = [
  {
    id: "demo-ayesha",
    customer_display_name: "Ayesha K.",
    content: "Absolutely stunning. The quality and packaging were beyond my expectations.",
    rating: 5,
  },
  {
    id: "demo-sana",
    customer_display_name: "Sana R.",
    content: "My go-to store for elegant jewellery. Truly exceptional service.",
    rating: 5,
  },
  {
    id: "demo-maria",
    customer_display_name: "Maria S.",
    content: "The ring was even more beautiful in person. I absolutely love it.",
    rating: 5,
  },
];

export default function HomePage() {
  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();
  const productRailRef = useRef<HTMLDivElement | null>(null);
  const [banners, setBanners] = useState<PublicBanner[]>([]);
  const [bannerLoading, setBannerLoading] = useState(true);
  const [bannerError, setBannerError] = useState(false);
  const [bannerRetry, setBannerRetry] = useState(0);
  const [testimonials, setTestimonials] = useState<PublicTestimonial[]>([]);
  const [slideIndex, setSlideIndex] = useState(0);
  const [activeFaq, setActiveFaq] = useState(-1);
  const [paused, setPaused] = useState(false);
  const [storeCategories, setStoreCategories] = useState<HomeCategory[]>(
    demoCategories.map((category) => ({ ...category })),
  );
  const [storeProducts, setStoreProducts] = useState<Product[]>(demoProducts);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [inquiryNotice, setInquiryNotice] = useState("");
  const [inquirySubmitting, setInquirySubmitting] = useState(false);

  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setInquirySubmitting(true);
    setInquiryNotice("");

    try {
      const result = await submitContactInquiry({
        customer_name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        phone: String(formData.get("phone") ?? ""),
        topic: String(formData.get("topic") ?? ""),
        message: String(formData.get("message") ?? ""),
      });

      if (result.error) {
        setInquiryNotice("We couldn’t send your enquiry right now. Please try again in a moment.");
        return;
      }

      form.reset();
      setInquiryNotice("Thank you. Your enquiry has been sent to our team.");
    } catch {
      setInquiryNotice("We couldn’t send your enquiry right now. Please try again in a moment.");
    } finally {
      setInquirySubmitting(false);
    }
  }

  function scrollProductRail(direction: -1 | 1) {
    productRailRef.current?.scrollBy({ left: direction * 230, behavior: "smooth" });
  }

  useEffect(() => {
    let active = true;
    setBannerLoading(true);
    setBannerError(false);

    void getHomepageContent()
      .then((content) => {
        if (!active) return;
        setBanners(content.banners);
        setSlideIndex(0);
        setTestimonials(content.testimonials);
      })
      .catch(() => {
        if (active) {
          setBanners([]);
          setBannerError(true);
        }
      })
      .finally(() => {
        if (active) setBannerLoading(false);
      });

    void listStorefrontCategories()
      .then((items) => {
        if (active) setStoreCategories(items.map(({ name, slug, image }) => ({ name, slug, image })));
      })
      .catch(() => undefined);

    void listStorefrontProducts()
      .then((items) => {
        if (active) setStoreProducts(items);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [bannerRetry]);

  useEffect(() => {
    document.documentElement.classList.add("pj-motion-ready");

    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll<HTMLElement>(".pj-reveal").forEach((item) => item.classList.add("is-visible"));
      return () => document.documentElement.classList.remove("pj-motion-ready");
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );

    const observeRevealItems = (root: ParentNode = document) => {
      root.querySelectorAll<HTMLElement>(".pj-reveal:not(.is-visible)").forEach((item) => observer.observe(item));
    };

    observeRevealItems();
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach(({ addedNodes }) => {
        addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches(".pj-reveal:not(.is-visible)")) observer.observe(node);
          observeRevealItems(node);
        });
      });
    });
    const main = document.querySelector("main");
    if (main) mutationObserver.observe(main, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      document.documentElement.classList.remove("pj-motion-ready");
    };
  }, []);

  const slides: HeroSlide[] = banners.map((banner) => ({
    id: banner.id,
    desktop_image_url: banner.desktop_image_url,
    mobile_image_url: banner.mobile_image_url,
    eyebrow: banner.eyebrow ?? "",
    headline: banner.headline ?? "",
    tagline: banner.tagline ?? undefined,
    subtitle: banner.subtitle ?? "",
    cta_label: banner.cta_label ?? "",
    cta_url: banner.cta_url?.startsWith("/") ? banner.cta_url : "",
  }));
  const activeSlide = slides.length ? slides[slideIndex % slides.length] : null;
  const visibleTestimonials = (testimonials.length > 0 ? testimonials : demoTestimonials).slice(0, 3);
  const featuredTestimonial = visibleTestimonials[0];
  const supportingTestimonials = visibleTestimonials.slice(1);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = window.setInterval(() => {
      setSlideIndex((current) => (current + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  function showPreviousSlide() {
    setSlideIndex((current) => (current - 1 + slides.length) % slides.length);
  }

  function showNextSlide() {
    setSlideIndex((current) => (current + 1) % slides.length);
  }

  return (
    <main className="overflow-hidden bg-[#fbf8f3]">
      <section
        aria-label="Pandurang Jewellers featured collections"
        className="relative isolate flex min-h-[min(690px,calc(100svh-96px))] items-center overflow-hidden bg-[#2a0f12] sm:min-h-[min(740px,calc(100svh-106px))] lg:min-h-[min(790px,calc(100svh-110px))]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <style>{`
          @keyframes pj-hero-fade {
            0% { opacity: 0; transform: translateY(26px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .pj-hero-fade { animation: pj-hero-fade 1s cubic-bezier(0.22, 1, 0.36, 1) both; }
          @keyframes pj-kenburns {
            0% { transform: scale(1.04); }
            100% { transform: scale(1.16); }
          }
          .pj-kenburns { animation: pj-kenburns 9s ease-out forwards; }
          @keyframes pj-progress {
            0% { transform: scaleX(0); }
            100% { transform: scaleX(1); }
          }
        `}</style>

        {activeSlide ? (
          <>
            {/* Stacked background slides with crossfade + ken burns */}
            {slides.map((slide, index) => {
              const isActive = index === slideIndex % slides.length;
              return (
                <picture
                  key={slide.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 -z-20 h-full w-full transition-opacity duration-[1300ms] ease-in-out ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {slide.mobile_image_url && (
                    <source media="(max-width: 767px)" srcSet={slide.mobile_image_url} />
                  )}
                  <img
                    alt={isActive ? slide.headline || "Pandurang Jewellers collection" : ""}
                    className={`h-full w-full object-cover object-[63%_center] ${isActive ? "pj-kenburns" : ""}`}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    src={slide.desktop_image_url}
                  />
                </picture>
              );
            })}

            {/* Cinematic overlays */}
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(24,8,10,.94)_0%,rgba(34,12,15,.86)_26%,rgba(46,20,22,.58)_50%,rgba(35,12,14,.22)_78%,rgba(22,8,10,.4)_100%)]" />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_30%_50%,rgba(198,161,91,0.1)_0%,transparent_62%)]" />

            {/* Decorative gold frame accent */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-4 z-10 h-14 w-14 border-l border-t border-[#c6a15b]/50 sm:left-8 sm:top-8 sm:h-20 sm:w-20"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 left-4 z-10 h-14 w-14 border-b border-l border-[#c6a15b]/50 sm:bottom-8 sm:left-8 sm:h-20 sm:w-20"
            />

            {/* Slide content */}
            <div className="pj-container relative z-10 w-full py-16 sm:py-20 lg:py-24">
              <div aria-live="polite" className="pj-hero-fade max-w-[660px] text-[#fbf4ea]" key={activeSlide.id}>
                {activeSlide.eyebrow && (
                  <p className="mb-5 flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.4em] text-[#d9b775] sm:text-[10px] sm:tracking-[0.45em]">
                    <span aria-hidden="true" className="h-px w-10 bg-[#d9b775]/70" />
                    {activeSlide.eyebrow}
                  </p>
                )}
                {activeSlide.headline && (
                  <h1 className="pj-display max-w-[640px] whitespace-pre-line text-[2.6rem] font-normal leading-[1.04] text-white drop-shadow-[0_2px_22px_rgba(0,0,0,0.45)] sm:text-6xl lg:text-[78px]">
                    {activeSlide.headline}
                  </h1>
                )}
                {activeSlide.tagline && (
                  <p className="mt-2 font-serif text-3xl italic leading-[1.1] text-[#e7c98c] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] sm:text-4xl lg:text-[52px]">
                    {activeSlide.tagline}
                  </p>
                )}
                {activeSlide.subtitle && (
                  <p className="mt-6 max-w-[480px] text-sm leading-7 text-white/85 sm:text-[15px] sm:leading-8">
                    {activeSlide.subtitle}
                  </p>
                )}
                {activeSlide.cta_label && activeSlide.cta_url && (
                  <div className="mt-9 flex flex-wrap items-center gap-4 sm:mt-11">
                    <Link
                      className="group relative inline-flex items-center gap-3 overflow-hidden bg-[#c6a15b] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#2a0f12] shadow-[0_12px_34px_rgba(198,161,91,0.42)] transition-all duration-500 hover:-translate-y-0.5 hover:bg-[#d9b775] hover:shadow-[0_16px_44px_rgba(198,161,91,0.6)] sm:px-9 sm:py-[18px] sm:text-[11px]"
                      to={activeSlide.cta_url}
                    >
                      <span className="relative z-10">{activeSlide.cta_label}</span>
                      <ArrowRight
                        className="relative z-10 transition-transform duration-300 group-hover:translate-x-1.5"
                        size={16}
                      />
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Navigation + indicators */}
            {slides.length > 1 && (
              <>
                <button
                  aria-label="Previous hero slide"
                  className="absolute left-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-[#d9b775] hover:bg-[#d9b775] hover:text-[#2a0f12] sm:left-6 sm:h-[52px] sm:w-[52px]"
                  onClick={showPreviousSlide}
                  type="button"
                >
                  <ChevronLeft size={20} strokeWidth={1.4} />
                </button>
                <button
                  aria-label="Next hero slide"
                  className="absolute right-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-[#d9b775] hover:bg-[#d9b775] hover:text-[#2a0f12] sm:right-6 sm:h-[52px] sm:w-[52px]"
                  onClick={showNextSlide}
                  type="button"
                >
                  <ChevronRight size={20} strokeWidth={1.4} />
                </button>

                <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-4 sm:bottom-8 sm:gap-5">
                  <span className="text-[10px] font-semibold tracking-[0.15em] text-[#d9b775] sm:text-[11px]">
                    {String((slideIndex % slides.length) + 1).padStart(2, "0")}
                  </span>
                  <div className="flex items-center gap-2 sm:gap-2.5">
                    {slides.map((slide, index) => {
                      const isActive = index === slideIndex % slides.length;
                      return (
                        <button
                          key={slide.id}
                          aria-label={`Show slide ${index + 1}`}
                          aria-pressed={isActive}
                          className="group relative flex h-5 items-center"
                          onClick={() => setSlideIndex(index)}
                          type="button"
                        >
                          <span
                            className={`relative block overflow-hidden rounded-full bg-white/25 transition-all duration-500 ${
                              isActive ? "w-12 sm:w-14" : "w-5 group-hover:w-7 sm:w-6"
                            }`}
                            style={{ height: "2px" }}
                          >
                            {isActive && (
                              <span
                                key={`progress-${slideIndex}`}
                                className="absolute inset-0 origin-left rounded-full bg-[#d9b775]"
                                style={{
                                  animation: "pj-progress 5500ms linear forwards",
                                  animationPlayState: paused ? "paused" : "running",
                                }}
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[10px] font-medium tracking-[0.15em] text-white/50 sm:text-[11px]">
                    {String(slides.length).padStart(2, "0")}
                  </span>
                </div>
              </>
            )}

            {/* Scroll cue */}
            <div className="absolute bottom-6 right-6 z-10 hidden flex-col items-center gap-2 text-[8px] uppercase tracking-[0.3em] text-white/55 lg:right-10 md:flex">
              <span aria-hidden="true" className="h-10 w-px bg-gradient-to-b from-transparent via-white/40 to-transparent" />
              <span>SCROLL</span>
            </div>
          </>
        ) : (
          <div
            aria-live="polite"
            className="pj-container flex min-h-[min(690px,calc(100svh-96px))] w-full items-center justify-center py-16 text-center text-[#fff8ee]"
          >
            <div className="pj-hero-fade max-w-lg">
              <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full border border-[#c6a15b]/55 text-[#d5b46b]">
                <Star size={24} strokeWidth={1.1} />
              </div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.4em] text-[#d5b46b]">PANDURANG JEWELLERS</p>
              <h1 className="pj-display mt-4 text-3xl font-normal sm:text-4xl">
                {bannerLoading
                  ? "A new story is on its way"
                  : bannerError
                    ? "Our collection is taking a moment"
                    : "A new story is coming soon"}
              </h1>
              <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-white/75">
                {bannerLoading
                  ? "We’re bringing the latest collection to you."
                  : bannerError
                    ? "Please try again shortly."
                    : "Our latest jewellery edit will appear here soon."}
              </p>
              {bannerError && (
                <button
                  className="mt-6 border border-[#d5b46b]/70 px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#fff8ee] transition hover:bg-white/10"
                  onClick={() => setBannerRetry((value) => value + 1)}
                  type="button"
                >
                  TRY AGAIN
                </button>
              )}
              {bannerLoading && (
                <div className="mx-auto mt-7 h-px w-32 overflow-hidden bg-white/20">
                  <div className="h-full w-1/2 animate-pulse bg-[#d5b46b]" />
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <section aria-label="Shopping benefits" className="pj-reveal pj-reveal--up bg-[#fbf8f3] px-4 py-3 sm:py-4">
        <div className="pj-container grid grid-cols-2 overflow-hidden rounded-2xl border border-[#e9e0d6] bg-white/80 shadow-[0_8px_28px_rgba(66,42,24,0.06)] divide-x divide-y divide-[#e9e0d6] sm:grid-cols-4 sm:divide-y-0 sm:rounded-full">
          {benefits.map(({ title, detail, icon: Icon }) => (
            <div className="flex min-h-[62px] items-center justify-center gap-2 px-2.5 py-2.5 sm:min-h-[70px] sm:gap-2.5 sm:px-4" key={title}>
              <Icon className="shrink-0 text-[#a98147]" size={16} strokeWidth={1.4} />
              <div className="min-w-0">
                <p className="text-[7px] font-semibold uppercase tracking-[0.07em] sm:text-[8px] sm:tracking-[0.09em]">{title}</p>
                <p className="mt-0.5 text-[7px] text-[#777168] sm:text-[8px]">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="pj-reveal pj-reveal--left border-b border-[#e9e0d6] py-9 sm:py-12">
        <div className="pj-container">
          <div className="mb-6 flex items-end justify-between sm:mb-8">
            <div>
              <p className="text-[8px] uppercase tracking-[0.25em] text-[#8f6d3f]">Find your everyday treasure</p>
              <h2 className="pj-display mt-1.5 text-2xl sm:text-3xl">
                <span className="text-[#302d29]">Shop by </span><span className="font-normal italic text-[#9a6c2b]">category</span>
              </h2>
            </div>
            <Link className="group inline-flex items-center gap-2 pb-1 text-[8px] font-medium uppercase tracking-[0.13em] hover:text-[#8f6d3f] sm:text-[9px]" to="/collections">
              VIEW ALL <ArrowRight className="transition-transform group-hover:translate-x-1" size={13} />
            </Link>
          </div>

          <div aria-label="Jewellery categories" className="pj-category-marquee -mx-5 overflow-hidden px-5 sm:mx-0 sm:px-0">
            <div className="pj-category-marquee__track flex w-max">
              {[0, 1].map((copy) => (
                <div
                  aria-hidden={copy === 1 ? "true" : undefined}
                  className="flex shrink-0 items-start gap-10 px-2.5 sm:gap-20 sm:px-10 lg:gap-20"
                  key={copy}
                >
                  {storeCategories.map((category) => (
                    <Link
                      aria-hidden={copy === 1 ? "true" : undefined}
                      className="group flex w-[96px] shrink-0 flex-col items-center text-center sm:w-[112px]"
                      key={`${copy}-${category.slug}`}
                      tabIndex={copy === 1 ? -1 : undefined}
                      to={`/collections/${category.slug}`}
                    >
                      <span className="grid h-[68px] w-[68px] place-items-center overflow-hidden rounded-full border border-[#e9e0d6] bg-[#f0e9df] transition duration-300 group-hover:scale-105 group-hover:border-[#b78d50] group-hover:shadow-[0_5px_20px_rgba(120,88,46,0.16)] sm:h-[82px] sm:w-[82px] lg:h-[94px] lg:w-[94px]">
                        <img alt={category.name} className="h-full w-full object-cover" loading="lazy" src={category.image} />
                      </span>
                      <span className="mt-2.5 whitespace-nowrap text-[8px] font-medium uppercase tracking-[0.1em] transition-colors group-hover:text-[#8f6d3f] sm:text-[9px]">
                        {category.name}
                      </span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pj-reveal pj-reveal--up bg-[#fbf1e7] py-9 sm:py-12 lg:py-14">
        <div className="pj-container">
          <div className="relative mb-6 sm:mb-8">
            <div className="text-center">
              <p className="inline-flex items-center gap-3 text-[8px] font-medium uppercase tracking-[0.22em] text-[#42191d] before:h-px before:w-7 before:bg-[#b9915b] after:h-px after:w-7 after:bg-[#b9915b] sm:text-[9px] sm:tracking-[0.26em]">
                PANDURANG JEWELLERS
              </p>
              <h2 className="pj-display mt-3 text-4xl leading-none sm:mt-4 sm:text-5xl lg:text-[3.5rem]">
                <span className="text-[#302d29]">Loved </span><span className="font-normal italic text-[#9a6c2b]">by you</span>
              </h2>
              <span className="mx-auto mt-4 block h-[2px] w-20 bg-[#42191d] sm:mt-5 sm:w-24" />
            </div>
            <Link className="group absolute right-0 top-1/2 hidden -translate-y-1/2 items-center gap-2 text-[9px] font-medium uppercase tracking-[0.13em] text-[#42191d] hover:text-[#8f6d3f] lg:inline-flex" to="/collections">
              ALL PIECES <ArrowRight className="transition-transform group-hover:translate-x-1" size={13} />
            </Link>
            <div className="mt-3 flex justify-center lg:hidden">
              <Link className="group inline-flex items-center gap-2 text-[8px] font-medium uppercase tracking-[0.13em] text-[#42191d] hover:text-[#8f6d3f]" to="/collections">
                ALL PIECES <ArrowRight className="transition-transform group-hover:translate-x-1" size={12} />
              </Link>
            </div>
          </div>

          {storeProducts.length === 0 ? (
            <p className="border border-[#e4d9ca] bg-white/60 p-6 text-sm text-[#777168]">
              New pieces are being added. Please check back soon.
            </p>
          ) : (
            <div className="relative">
              <div
                aria-label="Best-selling jewellery"
                className="pj-product-rail flex snap-x snap-mandatory gap-3 overflow-x-auto px-2 py-2 sm:gap-4 lg:gap-5"
                ref={productRailRef}
                role="region"
              >
                {storeProducts.slice(0, 10).map((product, index) => (
                  <article className="group relative w-[min(68vw,185px)] shrink-0 snap-start transform-gpu transition-[transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[195px] lg:w-[205px] xl:w-[210px] hover:z-20 hover:-translate-y-1 hover:scale-[1.06] hover:drop-shadow-[0_16px_20px_rgba(67,37,28,0.18)] motion-reduce:transition-none" key={product.id}>
                    <div className="relative overflow-hidden rounded-[7px] bg-[#eee5da]">
                      <Link aria-label={`View ${product.name}`} to={`/product/${product.slug}`}>
                        <img alt={product.name} className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" loading="lazy" src={product.image} />
                      </Link>
                      {(product.label || product.badge) && (
                        <span className={`absolute left-2 top-2 px-1.5 py-1 text-[6px] font-medium uppercase tracking-[0.1em] ${index === 0 ? "bg-[#42191d] text-[#fffaf4]" : "bg-[#fbf8f3]/95 text-[#302d29]"}`}>
                          {(product.label || product.badge || "").toUpperCase()}
                        </span>
                      )}
                      <button
                        aria-label={isSaved(product.id) ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                        aria-pressed={isSaved(product.id)}
                        className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-[#fffaf4]/95 text-[#4a3430] shadow-sm transition duration-300 hover:scale-110 hover:text-[#8f6d3f]"
                        onClick={() => toggle(product.id)}
                        type="button"
                      >
                        <Heart className={isSaved(product.id) ? "fill-[#b9915b] text-[#b9915b]" : ""} size={13} strokeWidth={1.4} />
                      </button>
                    </div>
                    <div className="px-0.5 pt-2.5">
                      <p className="truncate text-[6px] font-medium uppercase tracking-[0.12em] text-[#987748] sm:text-[7px]">{product.material}</p>
                      <Link className="pj-display mt-1 block truncate text-[13px] leading-snug text-[#302d29] sm:text-sm" to={`/product/${product.slug}`}>{product.name}</Link>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <p className="text-[10px] font-medium text-[#42191d] sm:text-[11px]">{formatPrice(product.price)}</p>
                        <button
                          aria-label={addedId === product.id ? `${product.name} added to bag` : `Add ${product.name} to bag`}
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition duration-300 hover:scale-110 ${addedId === product.id ? "bg-[#42191d] text-white" : "bg-[#b9915b] text-white hover:bg-[#9d7742]"}`}
                          onClick={() => {
                            addItem(product);
                            setAddedId(product.id);
                            window.setTimeout(() => setAddedId((id) => id === product.id ? null : id), 1600);
                          }}
                          type="button"
                        >
                          {addedId === product.id ? <ShoppingBag size={12} /> : <Plus size={13} strokeWidth={1.8} />}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <button
                aria-label="Scroll to more best sellers"
                className="absolute right-0 top-[40%] z-20 hidden h-8 w-8 translate-x-1/3 place-items-center rounded-full border border-[#d5b06f] bg-[#b9915b] text-white shadow-md transition hover:scale-105 hover:bg-[#9d7742] sm:grid"
                onClick={() => scrollProductRail(1)}
                type="button"
              >
                <ChevronRight size={16} strokeWidth={1.7} />
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="pj-container grid items-center gap-10 py-12 sm:gap-12 sm:py-16 md:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:py-20">
        <div className="pj-reveal pj-reveal--left pj-promise-visual group relative mx-auto w-full max-w-[680px] px-1 pb-3 pt-2 sm:px-3 sm:pb-4 sm:pt-3">
          <span aria-hidden="true" className="absolute left-0 top-0 h-[27%] w-[58%] border-l border-t border-[#b9915b]/80" />
          <span aria-hidden="true" className="absolute bottom-0 left-[8%] h-[24%] w-[62%] border-b border-l border-[#b9915b]/80" />
          <div className="pj-promise-main-image relative z-[1] aspect-[1.12] w-[88%] overflow-hidden bg-[#eee3d4] shadow-[0_18px_44px_rgba(57,39,27,0.12)]">
            <img alt="Layered gold necklaces, part of the Pandurang Jewellers collection" className="h-full w-full object-cover object-center" loading="lazy" src="https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1200&q=85" />
            <span className="absolute bottom-3 left-3 bg-[#fbf8f3]/95 px-3 py-2 text-[7px] font-medium uppercase tracking-[0.14em] text-[#302d29] sm:bottom-4 sm:left-4 sm:text-[8px]">Made with care</span>
          </div>
          <div className="pj-promise-detail-image absolute bottom-[11%] right-[2%] z-[2] w-[35%] overflow-hidden border-[4px] border-[#fbf8f3] bg-[#eee3d4] shadow-[0_14px_32px_rgba(57,39,27,0.18)] sm:right-[3%] sm:border-[5px]">
            <img alt="Pandurang artisan carefully setting a gold jewellery detail" className="aspect-[0.72] w-full object-cover" loading="lazy" src="/images/pandurang-artisan-craft-detail.webp" />
          </div>
          <div className="pj-promise-seal absolute bottom-[2%] right-[20%] z-[3] grid h-[74px] w-[74px] place-items-center rounded-full border border-[#b9915b] bg-[#fbf8f3] p-1.5 text-center shadow-[0_8px_20px_rgba(57,39,27,0.16)] sm:bottom-[1%] sm:right-[21%] sm:h-[92px] sm:w-[92px] sm:p-2">
            <span className="grid h-full w-full place-items-center rounded-full border border-[#b9915b]/50 px-1">
              <span className="flex flex-col items-center gap-1 text-[#42191d]">
                <BadgeCheck aria-hidden="true" className="text-[#b9915b]" size={17} strokeWidth={1.3} />
                <span className="text-[5px] font-medium uppercase leading-[1.35] tracking-[0.12em] sm:text-[6px]">Artisan crafted<br />in India</span>
              </span>
            </span>
          </div>
        </div>
        <div className="pj-reveal pj-reveal--right py-2 md:py-8">
          <p className="flex items-center gap-3 text-[8px] font-medium uppercase tracking-[0.25em] text-[#42191d] sm:text-[9px]">
            The Pandurang promise <span aria-hidden="true" className="h-px w-10 bg-[#b9915b]" />
          </p>
          <h2 className="pj-display mt-4 max-w-[500px] text-3xl font-normal leading-tight text-[#302d29] sm:text-4xl lg:text-5xl">
            Jewellery for the <span className="font-normal italic text-[#9a6c2b]">moments you keep close.</span>
          </h2>
          <p className="mt-4 max-w-[470px] text-xs leading-6 text-[#777168] sm:text-sm sm:leading-7">
            Thoughtful details, timeless design, and care in every piece. Discover jewellery made to feel personal, meaningful, and beautifully yours.
          </p>
          <Link className="group mt-6 inline-flex items-center gap-3 border-b border-[#b9915b] pb-2 text-[9px] font-medium uppercase tracking-[0.14em] text-[#302d29] transition-colors hover:text-[#8f6d3f]" to="/about">
            DISCOVER OUR STORY <ArrowRight className="transition-transform group-hover:translate-x-1" size={14} />
          </Link>
        </div>
      </section>

      <section aria-labelledby="homepage-faq-title" className="pj-faq-section px-5 py-8 sm:px-8 sm:py-10 lg:py-12">
        <div className="mx-auto grid max-w-[1240px] items-center gap-6 sm:gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          <div className="pj-reveal pj-reveal--left flex flex-col justify-center">
            <div className="mb-5 text-left sm:mb-6">
              <span className="pj-faq-kicker inline-flex items-center gap-1.5 rounded-full border border-[#b9915b]/50 bg-[#fffaf3]/80 px-3 py-1 text-[8px] font-medium uppercase tracking-[0.12em] text-[#42191d]">
                <Plus aria-hidden="true" size={10} strokeWidth={1.8} /> FAQs
              </span>
              <h2 id="homepage-faq-title" className="pj-display mt-3 text-[2rem] font-normal leading-[0.98] text-[#302d29] sm:mt-3 sm:text-[2.5rem] lg:text-[2.8rem]">
                Frequently Asked<br />
                <span className="font-normal italic text-[#9a6c2b]">Questions</span>
              </h2>
              <span aria-hidden="true" className="pj-faq-divider mt-3 flex items-center gap-3">
                <span className="h-px w-14 bg-[#b9915b] sm:w-16" />
                <span className="h-2 w-2 rotate-45 border border-[#b9915b]" />
              </span>
            </div>

            <div className="flex flex-col gap-2.5 sm:gap-3">
              {[
                {
                  question: "Is your jewellery BIS hallmarked?",
                  answer: "Applicable purity and hallmark details are shown on each product page. If you need help with a particular piece, please contact us before placing your order.",
                },
                {
                  question: "How is the final price calculated?",
                  answer: "Product prices are set by the store using the metal rate, jewellery weight and making charges. You can review the final listed price on the product page before checkout.",
                },
                {
                  question: "How long does delivery take?",
                  answer: "Once your order is confirmed, we will share its delivery and tracking updates with you. Delivery time can vary by destination.",
                },
                {
                  question: "What is your return policy?",
                  answer: <>Please review our <Link className="pj-faq-inline-link" to="/returns">Returns and refunds policy</Link> for the applicable terms. If you have a question about an order, our team can help.</>,
                },
              ].map(({ question, answer }, index) => {
                const isOpen = activeFaq === index;
                return (
                  <article className={`pj-faq-item ${isOpen ? "pj-faq-item--open" : ""}`} key={question}>
                    <h3 className="m-0">
                      <button
                        aria-controls={`homepage-faq-answer-${index}`}
                        aria-expanded={isOpen}
                        className="pj-faq-trigger"
                        onClick={() => setActiveFaq(isOpen ? -1 : index)}
                        type="button"
                      >
                        <span>{question}</span>
                        <span aria-hidden="true" className="pj-faq-toggle">
                          {isOpen ? <Minus size={16} strokeWidth={1.6} /> : <Plus size={16} strokeWidth={1.6} />}
                        </span>
                      </button>
                    </h3>
                    <div aria-hidden={!isOpen} className={`pj-faq-answer-grid ${isOpen ? "pj-faq-answer-grid--open" : ""}`} id={`homepage-faq-answer-${index}`}>
                      <div className="overflow-hidden">
                        <p className="pj-faq-answer">{answer}</p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            </div>

            <figure className="pj-reveal pj-reveal--right pj-faq-visual group relative m-0 min-h-[230px] overflow-hidden sm:min-h-[300px] lg:min-h-[390px]">
              <img
                alt="A diamond ring from the Pandurang Jewellers collection"
                className="absolute inset-0 h-full w-full object-cover object-[72%_center] transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                loading="lazy"
                src="/images/pandurang-ring-banner.webp"
              />
              <span aria-hidden="true" className="pj-faq-visual-frame" />
              <figcaption className="pj-faq-visual-caption">
                <span className="text-[8px] font-medium uppercase tracking-[0.2em] text-[#f1d9ab]">PANDURANG JEWELLERS</span>
                <span className="pj-display mt-1 block text-xl text-white sm:text-2xl">A promise in every sparkle</span>
              </figcaption>
            </figure>
        </div>
      </section>

      <section aria-labelledby="customer-stories-title" className="pj-testimonials-section px-5 py-7 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-[1240px]">
          <div className="pj-reveal pj-reveal--up text-center">
            <h2 id="customer-stories-title" className="pj-display text-[1.65rem] font-normal leading-tight text-[#302d29] sm:text-3xl">
              What Our <span className="italic text-[#9a6c2b]">Customers Say</span>
            </h2>
            <p className="mt-1.5 text-[10px] text-[#777168] sm:text-xs">Real stories. Genuine love.</p>
          </div>

          <div className="pj-testimonials-layout mt-4">
            {featuredTestimonial && (
              <article className="pj-reveal pj-reveal--left pj-testimonial-card pj-testimonial-card--featured" key={featuredTestimonial.id}>
                <span aria-hidden="true" className="pj-testimonial-avatar pj-testimonial-avatar--featured">
                  {featuredTestimonial.customer_display_name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <div aria-label={`${Math.min(5, Math.max(0, Number(featuredTestimonial.rating ?? 5)))} out of 5 stars`} className="flex gap-1 text-[#c99b54]">
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star key={index} size={15} strokeWidth={1.2} className={index < Number(featuredTestimonial.rating ?? 5) ? "fill-current" : ""} />
                    ))}
                  </div>
                  <span aria-hidden="true" className="pj-testimonial-quote-mark">“</span>
                  <p className="pj-testimonial-copy pj-testimonial-copy--featured">{featuredTestimonial.content}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#b9915b]/35 pt-2.5">
                    <span className="text-[11px] font-semibold text-[#42191d]">{featuredTestimonial.customer_display_name}</span>
                    <span aria-label="Verified customer" className="inline-flex items-center gap-1 text-[8px] text-[#777168]">
                      <BadgeCheck aria-hidden="true" className="text-[#a98147]" size={12} /> Verified Customer
                    </span>
                  </div>
                </div>
              </article>
            )}

            <div className="pj-testimonial-supporting">
              {supportingTestimonials.map((review, index) => {
                const rating = Math.min(5, Math.max(0, Number(review.rating ?? 5)));
                const initials = review.customer_display_name
                  .split(/\s+/)
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <article className={`pj-reveal pj-reveal--right pj-testimonial-card pj-testimonial-card--compact ${index > 0 ? "pj-reveal--delay" : ""}`} key={review.id}>
                    <span aria-hidden="true" className="pj-testimonial-avatar">{initials}</span>
                    <div className="min-w-0 flex-1">
                      <div aria-label={`${rating} out of 5 stars`} className="flex gap-0.5 text-[#c99b54]">
                        {Array.from({ length: 5 }, (_, index) => (
                          <Star key={index} size={11} strokeWidth={1.2} className={index < rating ? "fill-current" : ""} />
                        ))}
                      </div>
                      <p className="pj-testimonial-copy mt-1.5">“{review.content}”</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-[10px] font-semibold text-[#42191d]">{review.customer_display_name}</span>
                        <span aria-label="Verified customer" className="inline-flex items-center gap-1 text-[8px] text-[#777168]">
                          <BadgeCheck aria-hidden="true" className="text-[#a98147]" size={11} /> Verified Customer
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="homepage-contact-banner-title" className="bg-[#fbf1e7] px-0 pb-1 pt-5 sm:pt-8">
        <div className="w-full">
          <div className="pj-reveal pj-reveal--up relative isolate min-h-[310px] w-full overflow-hidden border-y border-[#b9915b]/35 bg-[#241812] shadow-[0_12px_34px_rgba(66,42,24,0.12)] sm:min-h-[340px]">
            <img
              alt="Bridal jewellery from the Pandurang Jewellers collection"
              className="absolute inset-0 -z-10 h-full w-full object-cover object-[62%_42%] sm:object-center"
              loading="lazy"
              src="/images/pandurang-jewellers-hero.webp"
            />
            <span aria-hidden="true" className="absolute inset-0 -z-[5] bg-gradient-to-r from-[#1b120e]/90 via-[#1b120e]/72 to-[#1b120e]/5" />
            <div className="relative z-10 flex min-h-[310px] w-full max-w-[900px] flex-col items-start justify-center px-6 py-8 sm:min-h-[340px] sm:px-12 sm:py-10 lg:px-16">
              <p className="text-[9px] font-medium uppercase tracking-[0.26em] text-[#e0c28e] sm:text-[10px]">PERSONAL SERVICE, ALWAYS</p>
              <h2 id="homepage-contact-banner-title" className="pj-display mt-3 max-w-2xl text-3xl font-normal leading-[1.08] text-white sm:text-4xl lg:text-5xl">
                A little help, <span className="italic text-[#e0c28e]">with care.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/90 sm:text-base sm:leading-7">
                Questions about a jewellery piece, an order, or a gift? Our team is here for you.
              </p>
              <a
                className="group mt-5 inline-flex items-center gap-3 bg-[#4a1c20] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#6a2b30] sm:mt-6 sm:px-7 sm:py-4 sm:text-[11px]"
                href="#contact-section"
                style={{ color: "#ffffff" }}
              >
                CONTACT US <ArrowRight className="transition-transform group-hover:translate-x-1" size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="contact-section" aria-labelledby="homepage-contact-title" className="scroll-mt-24 bg-[#fbf1e7] px-5 py-8 sm:px-8 sm:py-10 lg:min-h-[70vh]">
        <div className="mx-auto w-full max-w-[1560px]">
          <div className="pj-reveal pj-reveal--up mx-auto mb-6 max-w-4xl text-center sm:mb-7">
            <h2 id="homepage-contact-title" className="pj-display text-3xl font-normal leading-tight text-[#4a1c20] sm:text-4xl lg:text-[46px]">
              Get in Touch with <span className="italic text-[#9a6c2b]">Pandurang Jewellers</span>
            </h2>
            <span aria-hidden="true" className="mx-auto mt-3 flex w-fit items-center gap-3 sm:mt-4">
              <span className="h-px w-14 bg-[#b9915b] sm:w-20" />
              <span className="h-2.5 w-2.5 rotate-45 border border-[#b9915b]" />
              <span className="h-px w-14 bg-[#b9915b] sm:w-20" />
            </span>
            <p className="mx-auto mt-3 max-w-3xl text-xs leading-5 text-[#65594e] sm:mt-4 sm:text-sm sm:leading-6">
              Have a question about our jewellery, a custom design, or an order? We’re here to help.<br className="hidden sm:block" /> Get in touch with our team and we’ll be happy to assist you.
            </p>
          </div>

          <div className="grid items-stretch gap-4 lg:grid-cols-2 lg:gap-5">
          <form onSubmit={submitInquiry} className="pj-reveal pj-reveal--left grid content-start gap-3 rounded-2xl border border-[#b9915b]/50 bg-[#fffdf9] p-4 shadow-[0_12px_36px_rgba(66,42,24,0.06)] sm:grid-cols-2 sm:gap-3.5 sm:p-6">
            <div className="mb-0.5 sm:col-span-2">
              <h3 className="text-lg font-semibold text-[#4a1c20] sm:text-xl">Send Us an Enquiry</h3>
            </div>
            <label className="text-[9px] font-medium tracking-[0.06em] text-[#55483f] sm:text-[10px]">
              YOUR NAME
              <input autoComplete="name" className="mt-1.5 w-full border border-[#e4dacb] bg-[#fbf8f3] px-3 py-2.5 text-[11px] outline-none transition focus:border-[#b9915b] sm:text-xs" maxLength={120} name="name" placeholder="Enter your name" required />
            </label>
            <label className="text-[9px] font-medium tracking-[0.06em] text-[#55483f] sm:text-[10px]">
              EMAIL ADDRESS
              <input autoComplete="email" className="mt-1.5 w-full border border-[#e4dacb] bg-[#fbf8f3] px-3 py-2.5 text-[11px] outline-none transition focus:border-[#b9915b] sm:text-xs" maxLength={254} name="email" placeholder="you@example.com" required type="email" />
            </label>
            <label className="text-[9px] font-medium tracking-[0.06em] text-[#55483f] sm:text-[10px]">
              PHONE NUMBER <span className="font-normal text-[#8d857a]">(optional)</span>
              <input autoComplete="tel" className="mt-1.5 w-full border border-[#e4dacb] bg-[#fbf8f3] px-3 py-2.5 text-[11px] outline-none transition focus:border-[#b9915b] sm:text-xs" maxLength={20} name="phone" placeholder="Your contact number" type="tel" />
            </label>
            <label className="text-[9px] font-medium tracking-[0.06em] text-[#55483f] sm:text-[10px]">
              WHAT CAN WE HELP WITH?
              <select className="mt-1.5 w-full border border-[#e4dacb] bg-[#fbf8f3] px-3 py-2.5 text-[11px] outline-none transition focus:border-[#b9915b] sm:text-xs" defaultValue="" name="topic" required>
                <option disabled value="">Choose a topic</option>
                <option>Product enquiry</option>
                <option>Order support</option>
                <option>Returns and refunds</option>
                <option>Other question</option>
              </select>
            </label>
            <label className="text-[9px] font-medium tracking-[0.06em] text-[#55483f] sm:col-span-2 sm:text-[10px]">
              YOUR MESSAGE
              <textarea className="mt-1.5 min-h-20 w-full resize-y border border-[#e4dacb] bg-[#fbf8f3] px-3 py-2.5 text-[11px] leading-5 outline-none transition focus:border-[#b9915b] sm:min-h-24 sm:text-xs" maxLength={3000} minLength={10} name="message" placeholder="Share a few details so we can help you better…" required />
            </label>
            {inquiryNotice && <p aria-live="polite" className="text-xs leading-5 text-[#6f5b3d] sm:col-span-2">{inquiryNotice}</p>}
            <div className="sm:col-span-2">
              <button className="group inline-flex items-center gap-3 bg-[#4a1c20] px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#6a2b30] disabled:cursor-wait disabled:opacity-60 sm:text-[10px]" disabled={inquirySubmitting} type="submit" style={{ color: "#ffffff" }}>
                {inquirySubmitting ? "SENDING…" : "SEND YOUR ENQUIRY"} <ArrowRight className="transition-transform group-hover:translate-x-1" size={15} />
              </button>
            </div>
          </form>
          <div className="pj-reveal pj-reveal--right flex min-h-[350px] flex-col rounded-2xl border border-[#b9915b]/50 bg-[#fffdf9] p-4 shadow-[0_12px_36px_rgba(66,42,24,0.06)] sm:min-h-[390px] sm:p-6">
            <h3 className="text-lg font-semibold text-[#4a1c20] sm:text-xl">Our Location</h3>
            <div className="relative mt-3 min-h-[235px] flex-1 overflow-hidden rounded-xl border border-[#e8e0d4] bg-[#ece4d8] sm:min-h-[270px]">
              <iframe
                title="Pandurang Jewellers location on Google Maps"
                className="absolute inset-0 h-full w-full border-0 grayscale-[0.18]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://maps.google.com/maps?q=Pandurang%20Jewellers%2C%20Hangal%2C%20Karnataka%20581104%2C%20India&z=13&output=embed"
              />
            </div>
            <div className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-[#f4e6ca] px-3 py-2.5 text-center text-[10px] font-semibold text-[#805d31] sm:py-3 sm:text-xs">
              <span aria-hidden="true" className="h-2.5 w-2.5 rotate-45 border border-[#b9915b]" />
              Hangal, Karnataka 581104, India
            </div>
          </div>
          </div>
        </div>
      </section>
    </main>
  );
}