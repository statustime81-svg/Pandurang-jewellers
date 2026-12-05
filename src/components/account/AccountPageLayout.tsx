import type { ReactNode } from "react";
import { useAuth } from "../../features/auth/AuthContext";
import AccountNavigation from "./AccountNavigation";
import AccountPageHeader, { AccountEntrance } from "./AccountPageHeader";

export default function AccountPageLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const { profile } = useAuth();
  const name = profile?.full_name?.trim().split(/\s+/)[0] || "there";

  return (
    <main className="pj-container min-h-[65vh] py-6 sm:py-8 lg:py-10">
      <AccountPageHeader name={name} />
      <div className="mt-5 sm:mt-6">
        <AccountNavigation />
      </div>
      <AccountEntrance delay={100}>
        <header className="mt-7 flex flex-col justify-between gap-3 sm:mt-9 sm:flex-row sm:items-end">
          <div>
            <p className="text-[9px] font-medium tracking-[0.22em] text-[#927546]">MY PANDURANG ACCOUNT</p>
            <h2 className="pj-display mt-2 text-3xl text-[#302d29] sm:text-4xl">{title}</h2>
            <p className="mt-2 max-w-2xl text-xs leading-5 text-[#777168] sm:text-sm">{description}</p>
          </div>
        </header>
      </AccountEntrance>
      <div className="mt-6 sm:mt-8">{children}</div>
    </main>
  );
}
