import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

export default function LoginPage() {
  const { user, profile, signIn, configured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user && profile?.role === "admin") return <Navigate to="/admin/dashboard" replace />;
  if (user && profile?.role === "staff") return <Navigate to="/staff" replace />;
  if (user && profile?.role === "customer") return <Navigate to="/account" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await signIn(email.trim(), password);
    setBusy(false);
    if (result.error) setError(result.error);
    else if (result.role === "admin") navigate("/admin/dashboard", { replace: true });
    else if (result.role === "staff") navigate("/staff", { replace: true });
    else {
      const requestedPath = (location.state as { from?: string } | null)?.from;
      navigate(requestedPath?.startsWith("/account") ? requestedPath : "/account", { replace: true });
    }
  }

  const inputClass = "mt-1 w-full border border-[#d9d0c3] bg-[#fbf9f5] px-3 py-3 text-sm outline-none focus:border-[#8f6d3f]";

  return (
    <main className="pj-container flex min-h-[65vh] items-center justify-center py-14">
      <section className="w-full max-w-[450px] border border-[#e8e0d4] bg-white p-6 sm:p-10">
        <p className="text-[10px] tracking-[0.22em] text-[#8f6d3f]">WELCOME BACK</p>
        <h1 className="pj-display mt-3 text-4xl">Sign in</h1>
        <p className="mt-3 text-sm leading-6 text-[#777168]">Sign in to view your account and order updates.</p>
        {!configured && <p className="mt-5 border border-[#e8d7b8] bg-[#fbf7ee] p-3 text-xs leading-5">Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env.local file, then restart Vite.</p>}
        {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-xs">Email address<input className={inputClass} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label className="block text-xs">Password<input className={inputClass} type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <button disabled={busy || !configured} className="mt-2 w-full bg-[#302d29] px-5 py-4 text-[10px] tracking-[0.16em] text-white hover:bg-[#8f6d3f] disabled:cursor-not-allowed disabled:opacity-50">{busy ? "SIGNING IN..." : "SIGN IN"}</button>
        </form>
        <p className="mt-6 text-center text-xs text-[#777168]">New to Pandurang? <Link to="/register" className="text-[#8f6d3f] underline underline-offset-4">Create an account</Link></p>
      </section>
    </main>
  );
}
