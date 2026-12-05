export default function StaffStatusBadge({ active }: { active: boolean }) {
  return <span className={"inline-flex items-center gap-1.5 border px-2 py-1 text-[9px] uppercase tracking-wider " + (active ? "border-green-200 bg-green-50 text-green-800" : "border-[#e5dfd4] bg-[#f5f2ec] text-[#706b62]")}><span className={"h-1.5 w-1.5 rounded-full " + (active ? "bg-green-600" : "bg-[#999286]")} />{active ? "Active" : "Paused"}</span>;
}
