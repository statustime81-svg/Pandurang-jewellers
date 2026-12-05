import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowDownUp, Search } from "lucide-react";
import { adjustInventory, getInventory, type InventoryRow } from "../../features/admin/inventoryApi";

export default function InventoryPage() {
  const [rows, setRows] = useState<InventoryRow[]>([]);
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState("");
  const [quantityChange, setQuantityChange] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    const result = await getInventory();
    setRows(result.data ?? []);
    setError(result.error ?? "");
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => rows.filter((row) =>
    (row.name + " " + row.sku + " " + (row.variant_name ?? "")).toLowerCase().includes(search.toLowerCase()),
  ), [rows, search]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const selected = rows.find((row) => (row.variant_id ?? row.id) === selection);
    if (!selected) {
      setError("Select a product or variant.");
      return;
    }
    const change = Number(quantityChange);
    if (!Number.isInteger(change) || change === 0) {
      setError("Enter a non-zero whole-number stock change.");
      return;
    }
    setBusy(true);
    const result = await adjustInventory({
      productId: selected.id,
      variantId: selected.variant_id,
      quantityChange: change,
      reason: reason.trim(),
    });
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setNotice("Stock adjustment saved with its reason and movement history.");
    setQuantityChange("");
    setReason("");
    await load();
  }

  return (
    <main>
      <div className="mb-6"><p className="text-[9px] tracking-[0.18em] text-[#93856d]">COMMERCE OPERATIONS</p><h1 className="pj-display mt-2 text-3xl sm:text-4xl">Inventory</h1><p className="mt-2 text-xs text-[#777168]">Every adjustment needs a quantity change and reason.</p></div>
      {error && <p role="alert" className="mb-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
      {notice && <p role="status" className="mb-5 border border-green-200 bg-green-50 p-3 text-xs text-green-900">{notice}</p>}

      <section className="border border-[#e7e2d9] bg-white p-5 sm:p-6">
        <h2 className="pj-display text-2xl">Adjust stock</h2>
        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="text-xs xl:col-span-2">Product / variant<select required value={selection} onChange={(event) => setSelection(event.target.value)} className="mt-1 w-full border border-[#d9d0c3] bg-white px-3 py-3 text-xs"><option value="">Select an item</option>{rows.map((row) => <option key={row.variant_id ?? row.id} value={row.variant_id ?? row.id}>{row.name}{row.variant_name ? " · " + row.variant_name : ""} · stock {row.stock_quantity}</option>)}</select></label>
          <label className="text-xs">Change quantity (+/-)<input required type="number" step="1" value={quantityChange} onChange={(event) => setQuantityChange(event.target.value)} placeholder="Example: 5 or -2" className="mt-1 w-full border border-[#d9d0c3] px-3 py-3 text-xs" /></label>
          <label className="text-xs">Reason<input required minLength={3} maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Stock received, correction..." className="mt-1 w-full border border-[#d9d0c3] px-3 py-3 text-xs" /></label>
          <button disabled={busy} className="inline-flex items-center justify-center gap-2 bg-[#252622] px-5 py-3 text-[10px] tracking-[0.12em] text-white hover:bg-[#8f6d3f] disabled:opacity-50 sm:col-span-2 xl:col-span-4"><ArrowDownUp size={14} />{busy ? "SAVING..." : "SAVE STOCK ADJUSTMENT"}</button>
        </form>
      </section>

      <div className="mt-7 flex items-center gap-2 border border-[#e7e2d9] bg-white px-3"><Search size={15} className="text-[#93856d]" /><label className="sr-only" htmlFor="inventory-search">Search inventory</label><input id="inventory-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product, SKU, or variant" className="w-full py-3 text-xs outline-none" /></div>

      <div className="mt-4 overflow-x-auto border border-[#e7e2d9] bg-white"><table className="w-full min-w-[680px] text-left text-xs">
        <thead className="bg-[#f7f6f2] text-[9px] tracking-[0.12em] text-[#777168]"><tr><th className="px-5 py-4">PRODUCT</th><th className="px-5 py-4">SKU</th><th className="px-5 py-4">VARIANT</th><th className="px-5 py-4">AVAILABLE</th><th className="px-5 py-4">LEVEL</th></tr></thead>
        <tbody>{loading ? <tr><td colSpan={5} className="px-5 py-8 text-center text-[#777168]">Loading inventory...</td></tr> : filtered.map((row) => <tr key={row.variant_id ?? row.id} className="border-t border-[#eee9e0]"><td className="px-5 py-4">{row.name}</td><td className="px-5 py-4 text-[#777168]">{row.sku}</td><td className="px-5 py-4">{row.variant_name ?? "—"}</td><td className="px-5 py-4">{row.stock_quantity}</td><td className="px-5 py-4">{row.stock_quantity === 0 ? "Out of stock" : row.stock_quantity <= row.low_stock_threshold ? "Low stock" : "In stock"}</td></tr>)}</tbody>
      </table></div>
      <p className="mt-3 text-[10px] leading-5 text-[#777168]">Database adjustment runs atomically with the stock movement record. Negative stock is rejected.</p>
    </main>
  );
}
