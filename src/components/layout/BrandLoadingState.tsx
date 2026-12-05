type Props = {
  label?: string;
  variant?: "page" | "section" | "inline";
};

const variants = {
  page: "min-h-[42vh] py-12",
  section: "min-h-36 py-5",
  inline: "min-h-24 py-3",
};

export default function BrandLoadingState({
  label = "Loading Pandurang Jewellers",
  variant = "section",
}: Props) {
  return (
    <div
      aria-label={label}
      aria-live="polite"
      className={`grid place-items-center ${variants[variant]}`}
      role="status"
    >
      <span className="sr-only">{label}</span>
      <span className="relative flex flex-col items-center">
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 aspect-square w-32 -translate-x-1/2 -translate-y-[60%] rounded-full border border-[#c6a46b]/25 before:absolute before:inset-1.5 before:rounded-full before:border before:border-dashed before:border-[#c6a46b]/20 motion-safe:animate-[spin_12s_linear_infinite]"
        >
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#a98343] shadow-[0_0_12px_rgba(169,131,67,0.55)]" />
        </span>
        <img
          alt="Pandurang Jewellers"
          className="relative z-[1] block h-auto w-[min(250px,74vw)] object-contain motion-safe:animate-pulse [filter:drop-shadow(0_10px_22px_rgba(117,79,27,0.16))]"
          decoding="async"
          fetchPriority="high"
          height={1024}
          src="/assets/pandurang-logo-transparent.webp"
          width={1536}
        />
        <span aria-hidden="true" className="pj-preloader-track">
          <span />
        </span>
        <span aria-hidden="true" className="mt-3 text-[8px] font-medium uppercase tracking-[0.24em] text-[#8f6d3f]">A little shine is on its way</span>
      </span>
    </div>
  );
}
