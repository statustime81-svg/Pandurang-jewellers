import { Boxes, ClipboardList } from "lucide-react";
import { useStaffPermissions } from "../admin/staff/useStaffPermissions";
import StaffPageHeader from "../../components/staff/StaffPageHeader";
import StaffQuickLinkCard from "../../components/staff/StaffQuickLinkCard";

export default function StaffHomePage() {
  const { access } = useStaffPermissions();
  const grants = access?.permissions ?? [];
  const canSee = (module: string) => grants.some(grant => grant.module === module && grant.can_view);
  return (
    <main className="space-y-6">
      <StaffPageHeader eyebrow="PANDURANG JEWELLERS · OPERATIONS" title="Staff workspace" description="Open the store modules assigned to your account. Your access is limited to the permissions set by an administrator." />
      <div className="grid gap-4 sm:grid-cols-2">
        {canSee("orders") && <StaffQuickLinkCard to="/staff/orders" title="Orders" description="Review orders and, if allowed, move them through fulfilment." icon={ClipboardList} />}
        {canSee("inventory") && <StaffQuickLinkCard to="/staff/inventory" title="Inventory" description="Check product availability and record authorised stock adjustments." icon={Boxes} />}
      </div>
      {!canSee("orders") && !canSee("inventory") && <p className="border border-[#e8e0d4] bg-white p-6 text-xs text-[#777168]">No operations module is assigned yet. Ask an administrator to grant access.</p>}
    </main>
  );
}
