import { useState, type FormEvent } from "react";
import { Gem, LockKeyhole, ShieldCheck } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

export default function AdminLoginPage() {
  const { user, profile, signIn, signOut, configured } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user && profile?.role === "admin" && profile.is_active) return <Navigate to="/admin/dashboard" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await signIn(email.trim(), password);
    if (result.error) {
      setError(result.error);
      setBusy(false);
      return;
    }
    if (result.role !== "admin" || !result.isActive) {
      await signOut();
      setError("This account does not have active administrator access.");
      setBusy(false);
      return;
    }
    navigate("/admin/dashboard", { replace: true });
    setBusy(false);
  }

  const field = "mt-2 w-full rounded-lg border border-[#ded3c2] bg-[#fbf9f5] px-4 py-3.5 text-sm text-[#302d29] outline-none transition placeholder:text-[#a59b8a] focus:border-[#8f6d3f] focus:ring-2 focus:ring-[#b9915b]/20";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fbf9f5] px-4 py-8 sm:px-8">
      <section className="grid w-full max-w-[980px] overflow-hidden rounded-2xl border border-[#e8e0d4] bg-white shadow-[0_28px_80px_rgba(68,40,30,0.12)] md:min-h-[570px] md:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative flex min-h-[210px] flex-col justify-between overflow-hidden bg-[#5f1725] p-7 text-[#fffaf1] sm:p-10 md:min-h-full">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full border border-[#d9bd80]/30" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full border border-[#d9bd80]/25" />
          <div className="relative flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#d9bd80]/70 bg-[#d9bd80] text-[#5f1725]"><Gem size={21} strokeWidth={1.6} /></span>
            <span><span className="block text-xs font-semibold tracking-[0.18em]">PANDURANG</span><span className="mt-1 block text-[9px] tracking-[0.25em] text-[#f5e7cb]/75">JEWELLERS</span></span>
          </div>
          <div className="relative my-8 md:my-0">
            <p className="text-[10px] tracking-[0.24em] text-[#dfc58f]">STORE ADMINISTRATION</p>
            <h1 className="mt-4 max-w-sm font-[Georgia,serif] text-3xl leading-tight text-[#fffaf1] sm:text-4xl">Manage your store with care.</h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-[#f6e9d9]/75">Products, orders and customer experience, together in one place.</p>
          </div>
          <div className="relative hidden items-center gap-2 border-t border-white/15 pt-5 text-[10px] tracking-[0.1em] text-[#f6e9d9]/75 md:flex"><ShieldCheck size={14} className="text-[#dfc58f]" /> SECURE ADMIN ACCESS</div>
        </aside>

        <div className="flex items-center px-6 py-8 sm:px-10 md:px-14">
          <div className="mx-auto w-full max-w-[430px]">
            <div className="mb-7 flex h-11 w-11 items-center justify-center rounded-full bg-[#f7f0e5] text-[#8f6d3f] md:hidden"><LockKeyhole size={18} /></div>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#8f6d3f]">ADMINISTRATOR PORTAL</p>
            <h2 className="mt-2 font-[Georgia,serif] text-3xl font-medium text-[#5f1725] sm:text-[2.5rem]">Sign in</h2>
            <p className="mt-3 text-sm leading-6 text-[#777168]">Use an active account with the administrator role.</p>

            {!configured && <p className="mt-5 rounded-lg border border-[#e8d7b8] bg-[#fbf7ee] p-3 text-xs leading-5 text-[#55483f]">Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local, then restart Vite.</p>}
            {error && <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-800">{error}</p>}

            <form onSubmit={submit} className="mt-7 space-y-5">
              <label className="block text-xs font-medium text-[#55483f]">Email address<input className={field} type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" /></label>
              <label className="block text-xs font-medium text-[#55483f]">Password<input className={field} type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" /></label>
              <button disabled={busy || !configured} className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#641b2a] px-5 py-4 text-[11px] font-semibold tracking-[0.14em] text-white shadow-[0_8px_18px_rgba(95,23,37,0.16)] transition hover:-translate-y-0.5 hover:bg-[#4d1420] disabled:cursor-not-allowed disabled:opacity-50">{busy ? "VERIFYING ACCESS…" : <><LockKeyhole size={15} /> SIGN IN TO ADMIN</>}</button>
            </form>
            <Link to="/" className="mt-7 inline-flex w-full justify-center text-xs text-[#777168] underline decoration-[#b9915b] underline-offset-4 transition hover:text-[#641b2a]">Return to storefront</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
