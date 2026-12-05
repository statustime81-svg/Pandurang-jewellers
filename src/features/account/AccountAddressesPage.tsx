import { useEffect, useState } from "react";
import { ArrowRight, MapPin, Plus } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { listCustomerAddresses, removeCustomerAddress, saveCustomerAddress } from "../../services/api/customerAddresses";
import type { CustomerAddress, CustomerAddressInput } from "../../types/customerAddress";
import AccountPageLayout from "../../components/account/AccountPageLayout";
import { AccountEntrance } from "../../components/account/AccountPageHeader";
import AddressCard from "../../components/account/AddressCard";
import AddressForm from "../../components/account/AddressForm";
import CatalogueLoadingState from "../../components/catalogue/CatalogueLoadingState";

function toInput(item: CustomerAddress): CustomerAddressInput {
  const { id: _id, user_id: _userId, created_at: _createdAt, ...input } = item;
  return input;
}

export default function AccountAddressesPage() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [editing, setEditing] = useState<CustomerAddress | null>(null);
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    if (!user) return;
    setLoading(true);
    try {
      setAddresses(await listCustomerAddresses());
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load addresses.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void refresh(); }, [user?.id]);

  async function save(value: CustomerAddressInput) {
    if (!user) throw new Error("Sign in to update saved addresses.");
    setBusy(true);
    setError("");
    try {
      await saveCustomerAddress(user.id, value, editing?.id);
      setAdding(false);
      setEditing(null);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!user) return;
    setError("");
    try {
      await removeCustomerAddress(user.id, id);
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove this address.");
    }
  }

  return (
    <AccountPageLayout title="Saved addresses" description="Keep your delivery details close at hand. Choose a default address for a smoother checkout.">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e0d4] pb-3">
        <div>
          <p className="text-[9px] tracking-[0.15em] text-[#8a7d65]">YOUR DELIVERY DETAILS</p>
          {!loading && <p className="mt-1 text-[10px] text-[#777168]">{addresses.length} {addresses.length === 1 ? "saved address" : "saved addresses"}</p>}
        </div>
        {!adding && !editing && (
          <button
            onClick={() => { setAdding(true); setError(""); }}
            type="button"
            className="group/add inline-flex items-center gap-2 bg-[#641b2a] px-4 py-3 text-[9px] font-medium tracking-[0.12em] text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#4b111d] hover:shadow-[0_8px_20px_rgba(73,19,30,0.16)]"
          >
            <Plus size={14} className="transition-transform duration-300 group-hover/add:rotate-90" /> ADD ADDRESS
          </button>
        )}
      </div>

      {error && <p role="alert" className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{error}</p>}

      {(adding || editing) && (
        <AccountEntrance>
          <section className="border border-[#e8e0d4] bg-white p-5 shadow-[0_10px_30px_rgba(52,39,24,0.04)] sm:p-7">
            <div className="mb-5 flex items-center gap-3 border-b border-[#eee8de] pb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4efe5] text-[#927546]"><MapPin size={17} strokeWidth={1.4} /></span>
              <div><p className="text-[9px] tracking-[0.16em] text-[#927546]">ADDRESS BOOK</p><h3 className="pj-display mt-1 text-xl text-[#392e29]">{editing ? "Edit address" : "Add a delivery address"}</h3></div>
            </div>
            <AddressForm initial={editing ? toInput(editing) : undefined} onSubmit={save} onCancel={() => { setAdding(false); setEditing(null); }} busy={busy} />
          </section>
        </AccountEntrance>
      )}

      {loading && <div className="border border-[#e8e0d4] bg-white/60 p-3"><CatalogueLoadingState label="Loading addresses…" /></div>}

      {!loading && !adding && !editing && addresses.length === 0 && (
        <AccountEntrance>
          <div className="group/empty relative overflow-hidden border border-[#e8e0d4] bg-[linear-gradient(115deg,#fffdf9,#f5f0e7)] px-6 py-9 sm:px-10 sm:py-11">
            <span className="absolute -right-10 -top-12 h-48 w-48 rounded-full border border-[#d6c49c]/40 transition-transform duration-700 group-hover/empty:scale-110" />
            <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#d9c89f] bg-white/60 text-[#8e7142] transition-all duration-300 group-hover/empty:bg-[#641b2a] group-hover/empty:text-white"><MapPin size={20} strokeWidth={1.4} /></span>
                <div><p className="text-[9px] tracking-[0.18em] text-[#8c7146]">READY WHEN YOU ARE</p><h3 className="pj-display mt-1 text-2xl text-[#511521]">Add your first address</h3><p className="mt-1 text-xs text-[#777168]">Save a delivery location for your next jewellery order.</p></div>
              </div>
              <button type="button" onClick={() => setAdding(true)} className="group/cta inline-flex items-center gap-2 border-b border-[#b9915b] pb-1 text-[9px] font-medium tracking-[0.12em] text-[#5c1724] transition-colors hover:text-[#9b7040]">ADD ADDRESS <ArrowRight size={13} className="transition-transform duration-300 group-hover/cta:translate-x-1" /></button>
            </div>
          </div>
        </AccountEntrance>
      )}

      {!loading && addresses.length > 0 && !adding && !editing && (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((address, index) => (
            <AccountEntrance key={address.id} delay={index * 70}>
              <AddressCard address={address} onEdit={() => setEditing(address)} onRemove={() => void remove(address.id)} />
            </AccountEntrance>
          ))}
        </div>
      )}
    </AccountPageLayout>
  );
}
