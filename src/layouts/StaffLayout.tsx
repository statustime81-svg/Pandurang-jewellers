import { Outlet } from "react-router";
import { useAuth } from "../features/auth/AuthContext";
import { useStaffPermissions } from "../features/admin/staff/useStaffPermissions";
import StaffNavigation from "../components/staff/StaffNavigation";
export default function StaffLayout(){const{profile,signOut}=useAuth();const{access}=useStaffPermissions();return <div className="min-h-screen bg-[#f7f6f2] lg:flex"><StaffNavigation permissions={access?.permissions??[]} onSignOut={()=>void signOut()}/><div className="min-w-0 flex-1"><header className="flex min-h-[64px] items-center justify-between border-b border-[#e8e0d4] bg-white px-5 sm:px-8"><p className="text-[9px] tracking-[0.16em] text-[#8c806f]">OPERATIONS WORKSPACE</p><p className="text-xs">{profile?.full_name||"Staff"}</p></header><div className="p-5 sm:p-8"><Outlet/></div></div></div>;}
