import { LogOut, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

export default function AdminHeader() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/admin/login", { replace: true });
  }

  return (
    <header className="flex min-h-[72px] items-center justify-between gap-4 border-b border-[#e7e2d9] bg-white px-5 sm:px-8">
      <div>
        <p className="text-[9px] tracking-[0.18em] text-[#93856d]">PANDURANG JEWELLERS</p>
        <p className="mt-1 text-xs text-[#777168]">Store administration</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block"><p className="text-xs">{profile?.full_name || user?.email}</p><p className="mt-1 inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.12em] text-[#8f6d3f]"><ShieldCheck size={11} /> Administrator</p></div>
        <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-2 border border-[#e7e2d9] px-3 py-2 text-[10px] tracking-[0.1em] hover:border-[#b9915b]"><LogOut size={14} /> SIGN OUT</button>
      </div>
    </header>
  );
}
