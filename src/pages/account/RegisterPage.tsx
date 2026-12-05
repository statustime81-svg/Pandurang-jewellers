import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

export default function RegisterPage() {
  const { user, signUp, configured } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/account" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (password.length < 8) {
      setError("Password kam se kam 8 characters ka hona chahiye.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Dono password match nahi kar rahe.");
      return;
    }
    setBusy(true);
    const result = await signUp({ fullName: fullName.trim(), phone: phone.trim(), email: email.trim(), password });
    setBusy(false);
    if (result.error) {
      setError(result.error);
    } else if (result.needsEmailConfirmation) {
      setNotice("Account request ready hai. Sign in se pehle apne email mein confirmation link check karein.");
    } else {
      navigate("/account", { replace: true });
    }
  }

  const inputClass = "mt-1 w-full border border-[#d9d0c3] bg-[#fbf9f5] px-3 py-3 text-sm outline-none focus:border-[#8f6d3f]";

  return (
    <main className="pj-container flex min-h-[65vh] items-center justify-center py-14">
      <section className="w-full max-w-[500px] border border-[#e8e0d4] bg-white p-6 sm:p-10">
        <p className="text-[10px] tracking-[0.22em] text-[#8f6d3f]">BECOME A PANDURANG CUSTOMER</p>
        <h1 className="pj-display mt-3 text-4xl">Create your account</h1>
        <p className="mt-3 text-sm leading-6 text-[#777168]">Save your details and follow your order updates.</p>
        {!configured && <p className="mt-5 border border-[#e8d7b8] bg-[#fbf7ee] p-3 text-xs leading-5">Add the Supabase URL and anon key to .env.local before account creation.</p>}
        {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
        {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 p-3 text-xs leading-5 text-green-900">{notice}</p>}
        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-xs sm:col-span-2">Full name<input className={inputClass} autoComplete="name" required value={fullName} onChange={(event) => setFullName(event.target.value)} /></label>
          <label className="text-xs">Phone number<input className={inputClass} type="tel" autoComplete="tel" inputMode="tel" pattern="[0-9+ ()-]{8,18}" required value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
          <label className="text-xs">Email address<input className={inputClass} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label className="text-xs">Password<input className={inputClass} type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <label className="text-xs">Confirm password<input className={inputClass} type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
          <button disabled={busy || !configured} className="mt-2 w-full bg-[#302d29] px-5 py-4 text-[10px] tracking-[0.16em] text-white hover:bg-[#8f6d3f] disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2">{busy ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}</button>
        </form>
        <p className="mt-6 text-center text-xs text-[#777168]">Already registered? <Link to="/login" className="text-[#8f6d3f] underline underline-offset-4">Sign in</Link></p>
      </section>
    </main>
  );
}
