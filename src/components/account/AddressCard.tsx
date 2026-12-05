import { MapPin, Pencil, Trash2 } from "lucide-react";
import type { CustomerAddress } from "../../types/customerAddress";

export default function AddressCard({ address, onEdit, onRemove }: { address: CustomerAddress; onEdit: () => void; onRemove: () => void }) {
  return (
    <article className="group/address relative overflow-hidden border border-[#e8e0d4] bg-white/75 p-5 shadow-[0_6px_20px_rgba(52,39,24,0.025)] transition-all duration-300 hover:-translate-y-1 hover:border-[#cbb581] hover:bg-white hover:shadow-[0_14px_32px_rgba(52,39,24,0.08)] sm:p-6">
      <span className="absolute right-0 top-0 h-20 w-20 translate-x-8 -translate-y-8 rounded-full border border-[#d8c69e]/45 transition-transform duration-500 group-hover/address:translate-x-5 group-hover/address:-translate-y-5" />
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4efe5] text-[#927546] transition-all duration-300 group-hover/address:bg-[#641b2a] group-hover/address:text-white"><MapPin size={17} strokeWidth={1.45} /></span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="pj-display text-xl text-[#392e29]">{address.label}</h3>
              {address.is_default && <span className="border border-[#d9c89f] bg-[#f8f2e5] px-2 py-1 text-[7px] font-medium tracking-[0.12em] text-[#775c2d]">DEFAULT</span>}
            </div>
            <p className="mt-1 text-[9px] tracking-[0.13em] text-[#99845f]">DELIVERY ADDRESS</p>
          </div>
        </div>
      </div>

      <div className="relative mt-5 border-t border-[#eee8de] pt-4">
        <p className="text-xs font-medium text-[#302d29]">{address.full_name}</p>
        <p className="mt-1 text-[10px] text-[#777168]">{address.phone}</p>
        <address className="mt-3 not-italic text-[10px] leading-5 text-[#69645d]">
          {address.address_line1}{address.address_line2 && `, ${address.address_line2}`}<br />
          {address.city}, {address.state} {address.pincode}<br />
          {address.country}
        </address>
      </div>

      <div className="relative mt-5 flex gap-2 border-t border-[#eee8de] pt-4">
        <button onClick={onEdit} type="button" className="group/edit inline-flex items-center gap-2 border border-[#ded5c6] px-3 py-2 text-[9px] font-medium tracking-[0.1em] text-[#554d43] transition-all duration-300 hover:border-[#641b2a] hover:bg-[#641b2a] hover:text-white">
          <Pencil size={12} className="transition-transform duration-300 group-hover/edit:rotate-[-8deg]" /> EDIT
        </button>
        <button onClick={onRemove} type="button" className="group/remove inline-flex items-center gap-2 border border-transparent px-3 py-2 text-[9px] font-medium tracking-[0.1em] text-[#8a554e] transition-all duration-300 hover:border-red-200 hover:bg-red-50 hover:text-red-800">
          <Trash2 size={12} className="transition-transform duration-300 group-hover/remove:scale-110" /> REMOVE
        </button>
      </div>
    </article>
  );
}
