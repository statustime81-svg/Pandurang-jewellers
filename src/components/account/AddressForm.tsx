import { useEffect, useState, type FormEvent } from "react";
import { emptyAddress, type CustomerAddressInput } from "../../types/customerAddress";

type Props={initial?:CustomerAddressInput; onSubmit:(value:CustomerAddressInput)=>Promise<void>; onCancel?:()=>void; busy?:boolean};
const inputClass="mt-1 w-full border border-[#ded5c6] bg-[#fbf9f5] px-3 py-3 font-sans text-sm text-[#302d29] outline-none transition-colors duration-200 placeholder:text-[#aaa296] hover:border-[#c7ae7a] focus:border-[#927546] focus:bg-white";
export default function AddressForm({initial,onSubmit,onCancel,busy=false}:Props) {
  const [value,setValue]=useState<CustomerAddressInput>(initial ?? emptyAddress);
  const [error,setError]=useState("");
  useEffect(()=>setValue(initial ?? emptyAddress),[initial]);
  async function submit(event:FormEvent){event.preventDefault();setError("");if(!/^\d{6}$/.test(value.pincode)){setError("Enter a valid six-digit PIN code.");return;}try{await onSubmit(value);}catch(e){setError(e instanceof Error?e.message:"Could not save this address.");}}
  function set<K extends keyof CustomerAddressInput>(key:K,next:CustomerAddressInput[K]){setValue(current=>({...current,[key]:next}));}
  return <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
    <label className="font-sans text-xs">Address label<select className={inputClass} value={value.label} onChange={e=>set("label",e.target.value)}><option>Home</option><option>Work</option><option>Other</option></select></label>
    <label className="font-sans text-xs">Full name<input className={inputClass} value={value.full_name} onChange={e=>set("full_name",e.target.value)} required autoComplete="name"/></label>
    <label className="font-sans text-xs">Phone<input className={inputClass} value={value.phone} onChange={e=>set("phone",e.target.value)} required inputMode="tel" autoComplete="tel"/></label>
    <label className="font-sans text-xs sm:col-span-2">Address line 1<input className={inputClass} value={value.address_line1} onChange={e=>set("address_line1",e.target.value)} required autoComplete="address-line1"/></label>
    <label className="font-sans text-xs sm:col-span-2">Address line 2 <span className="text-charcoal/40">optional</span><input className={inputClass} value={value.address_line2 ?? ""} onChange={e=>set("address_line2",e.target.value || null)} autoComplete="address-line2"/></label>
    <label className="font-sans text-xs">City<input className={inputClass} value={value.city} onChange={e=>set("city",e.target.value)} required autoComplete="address-level2"/></label>
    <label className="font-sans text-xs">State<input className={inputClass} value={value.state} onChange={e=>set("state",e.target.value)} required autoComplete="address-level1"/></label>
    <label className="font-sans text-xs">PIN code<input className={inputClass} value={value.pincode} onChange={e=>set("pincode",e.target.value.replace(/\D/g,"").slice(0,6))} required inputMode="numeric" autoComplete="postal-code"/></label>
    <label className="flex items-center gap-2 self-end font-sans text-xs"><input checked={value.is_default} onChange={e=>set("is_default",e.target.checked)} type="checkbox"/> Set as default</label>
    {error&&<p className="sm:col-span-2 font-sans text-xs text-red-700" role="alert">{error}</p>}
    <div className="flex flex-wrap gap-3 sm:col-span-2"><button disabled={busy} className="group/save inline-flex items-center gap-2 bg-[#641b2a] px-5 py-3 font-sans text-[9px] font-medium uppercase tracking-[0.13em] text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#4b111d] hover:shadow-[0_8px_20px_rgba(73,19,30,0.16)] disabled:cursor-wait disabled:opacity-50">{busy?"Saving…":"Save address"}<span className="transition-transform duration-300 group-hover/save:translate-x-1">→</span></button>{onCancel&&<button type="button" onClick={onCancel} className="border border-[#ded5c6] px-5 py-3 font-sans text-[9px] uppercase tracking-[0.13em] text-[#60594e] transition-all duration-300 hover:border-[#641b2a] hover:bg-[#f5f0e7]">Cancel</button>}</div>
  </form>;
}
