import { Link } from "react-router";
import type { ReactNode } from "react";
import type { StaffModule } from "../../types/staff";
import { useStaffPermissions } from "../../features/admin/staff/useStaffPermissions";

export default function StaffModuleGuard({module,action="view",children}:{module:StaffModule;action?:"view"|"manage";children:ReactNode}){
  const {loading,error,allowed}=useStaffPermissions(module,action);
  if(loading)return <div className="p-8 text-xs text-[#777168]">Checking module access…</div>;
  if(error)return <div role="alert" className="m-5 border border-red-200 bg-red-50 p-4 text-xs text-red-800">{error}</div>;
  if(!allowed)return <section className="mx-auto my-12 max-w-lg border border-[#e8e0d4] bg-white p-8 text-center"><h1 className="font-display text-2xl">Access not assigned</h1><p className="mt-3 text-xs leading-5 text-[#777168]">Ask the store administrator to grant access to this module.</p><Link to="/admin" className="mt-5 inline-block border-b border-[#b9915b] pb-1 text-xs">Back to admin</Link></section>;
  return <>{children}</>;
}
