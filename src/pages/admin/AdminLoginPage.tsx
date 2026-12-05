import { useState, type FormEvent } from "react";
import { Navigate, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

export default function AdminLoginPage() {
  const { user, profile, signIn, configured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user && profile?.role === "admin") return <Navigate to="/admin/dashboard" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await signIn(email.trim(), password);
    setBusy(false);
    if (result.error) {
      setError(result.error);
    } else {
      const destination = (location.state as { from?: string } | null)?.from;
      navigate(destination?.startsWith("/admin") ? destination : "/admin/dashboard", { replace: true });
    }
  }

  const fieldClass = "mt-1 w-full border border-[#d9d0c3] bg-[#fbf9f5] px-3 py-3 text-sm outline-none focus:border-[#8f6d3f]";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f6f2] p-5">
      <section className="w-full max-w-[430px] border border-[#e7e2d9] bg-white p-7 sm:p-10">
        <p className="text-[10px] tracking-[0.2em] text-[#8f6d3f]">PANDURANG JEWELLERS</p>
        <h1 className="pj-display mt-3 text-4xl">Administrator sign in</h1>
        <p className="mt-3 text-sm leading-6 text-[#777168]">Sign in with an account that has the administrator role.</p>
        {!configured && <p className="mt-5 bg-[#fbf7ee] p-3 text-xs leading-5">Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local first.</p>}
        {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-xs">Email<input className={fieldClass} type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label className="block text-xs">Password<input className={fieldClass} type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <button disabled={busy || !configured} className="w-full bg-[#252622] px-5 py-4 text-[10px] tracking-[0.16em] text-white hover:bg-[#8f6d3f] disabled:opacity-50">{busy ? "SIGNING IN..." : "SIGN IN TO ADMIN"}</button>
        </form>
        <Link to="/" className="mt-6 block text-center text-xs text-[#777168] underline underline-offset-4">Return to storefront</Link>
      </section>
    </main>
  );
}
