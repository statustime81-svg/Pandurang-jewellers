import { useEffect, useState, type ReactNode } from "react";
import { Sparkles } from "lucide-react";

export function AccountEntrance({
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

  const start = from === "left" ? "-translate-x-6" : from === "right" ? "translate-x-6" : "translate-y-6";

  return (
    <div
      style={{ transitionDelay: `${delay}ms` }}
      className={`${className} transform-gpu transition-[opacity,transform] duration-700 ease-[cubic-bezier(.2,.75,.25,1)] motion-reduce:transition-none ${visible ? "translate-x-0 translate-y-0 opacity-100" : `${start} opacity-0`}`}
    >
      {children}
    </div>
  );
}

export default function AccountPageHeader({ name = "there" }: { name?: string }) {
  return (
    <AccountEntrance>
      <section className="group relative isolate min-h-[154px] overflow-hidden rounded-[2px] bg-[#4b111d] text-white shadow-[0_16px_42px_rgba(73,19,30,0.1)] sm:min-h-[174px] lg:min-h-[184px]">
        <img
          src="/images/account-member-banner.webp"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.035] motion-reduce:transition-none"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#4b111d]/20 via-[#4b111d]/5 to-transparent" />
        <div className="relative flex min-h-[154px] items-center px-6 py-6 sm:min-h-[174px] sm:px-10 lg:min-h-[184px] lg:px-14">
          <div className="max-w-[62%] sm:max-w-[56%]">
            <p className="flex items-center gap-2 text-[8px] font-medium tracking-[0.25em] text-[#ead39a] sm:text-[10px]">
              <Sparkles size={12} strokeWidth={1.5} /> PANDURANG MEMBER
            </p>
            <h1 className="pj-display mt-3 text-2xl leading-tight text-[#fffaf2] sm:mt-4 sm:text-3xl lg:text-[2.6rem]">
              Welcome back, {name}
            </h1>
            <p className="mt-2 max-w-md text-[10px] leading-5 text-white/80 sm:text-xs sm:leading-6">
              Your Pandurang account, for a more personal jewellery experience.
            </p>
            <div className="mt-3 h-px w-10 bg-[#d8bd7d] transition-all duration-500 group-hover:w-16 sm:mt-4" />
          </div>
        </div>
      </section>
    </AccountEntrance>
  );
}
