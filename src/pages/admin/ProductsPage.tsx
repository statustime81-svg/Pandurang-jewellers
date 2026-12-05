import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { createProduct, deleteProduct, getCategories, getProducts, updateProduct, type AdminCategory, type AdminProduct } from "../../features/admin/adminApi";
import { formatPrice } from "../../features/products/demoData";

type ProductForm = {
  name: string; sku: string; slug: string; description: string; material: string; metal_type: string;
  purity: string; weight_grams: string; metal_rate_per_gram: string; making_charge: string;
  making_charge_type: string; price: string; sale_price: string; stock_quantity: string;
  low_stock_threshold: string; status: string; is_active: boolean; category_ids: string[];
  primary_image_url: string;
};

const emptyForm: ProductForm = {
  name: "", sku: "", slug: "", description: "", material: "", metal_type: "gold",
  purity: "", weight_grams: "", metal_rate_per_gram: "", making_charge: "",
  making_charge_type: "fixed", price: "", sale_price: "", stock_quantity: "0",
  low_stock_threshold: "3", status: "draft", is_active: true, category_ids: [],
  primary_image_url: "",
};

function toForm(product: AdminProduct): ProductForm {
  return {
    name: product.name, sku: product.sku, slug: product.slug, description: product.description ?? "",
    material: product.material ?? "", metal_type: product.metal_type ?? "gold", purity: product.purity ?? "",
    weight_grams: product.weight_grams == null ? "" : String(product.weight_grams),
    metal_rate_per_gram: product.metal_rate_per_gram == null ? "" : String(product.metal_rate_per_gram),
    making_charge: product.making_charge == null ? "" : String(product.making_charge),
    making_charge_type: product.making_charge_type ?? "fixed", price: String(product.price),
    sale_price: product.sale_price == null ? "" : String(product.sale_price),
    stock_quantity: String(product.stock_quantity), low_stock_threshold: String(product.low_stock_threshold),
    status: product.status, is_active: product.is_active, category_ids: product.category_ids ?? [],
    primary_image_url: product.primary_image_url ?? "",
  };
}

const field = "mt-1 w-full border border-[#ded3c2] bg-[#fbf9f5] px-3 py-2.5 text-xs outline-none transition focus:border-[#8f6d3f] focus:ring-2 focus:ring-[#641b2a]/15";

export default function ProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadData() {
    setLoading(true);
    const [productResult, categoryResult] = await Promise.all([getProducts(search, statusFilter), getCategories()]);
    setProducts(productResult.data ?? []);
    setCategories(categoryResult.data ?? []);
    setError(productResult.error ?? categoryResult.error ?? "");
    setLoading(false);
  }

  useEffect(() => { void loadData(); }, [search, statusFilter]);

  const visibleCount = useMemo(() => products.length, [products]);

  function startCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  function startEdit(product: AdminProduct) {
    setEditing(product);
    setForm(toForm(product));
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  function updateField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function makeSlug(value: string) {
    return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const numberOrNull = (value: string) => value.trim() === "" ? null : Number(value);
    const payload = {
      name: form.name.trim(), sku: form.sku.trim(), slug: form.slug.trim(), description: form.description.trim(),
      material: form.material.trim(), metal_type: form.metal_type, purity: form.purity.trim(),
      weight_grams: numberOrNull(form.weight_grams), metal_rate_per_gram: numberOrNull(form.metal_rate_per_gram),
      making_charge: numberOrNull(form.making_charge), making_charge_type: form.making_charge_type,
      price: Number(form.price), sale_price: numberOrNull(form.sale_price),
      stock_quantity: Number(form.stock_quantity), low_stock_threshold: Number(form.low_stock_threshold),
      status: form.status, is_active: form.is_active, category_ids: form.category_ids,
      primary_image_url: form.primary_image_url.trim(),
    };
    const result = editing ? await updateProduct(editing.id, payload) : await createProduct(payload);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setFormOpen(false);
    setNotice(editing ? "Product updated." : "Product created.");
    await loadData();
  }

  async function removeProduct(product: AdminProduct) {
    if (!window.confirm("Delete " + product.name + "? Historical order items keep their saved name and price.")) return;
    setError("");
    const result = await deleteProduct(product.id);
    if (result.error) setError(result.error);
    else {
      setNotice("Product deleted.");
      await loadData();
    }
  }

  return (
    <main>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-[9px] tracking-[0.18em] text-[#93856d]">CATALOGUE MANAGEMENT</p><h1 className="pj-display mt-2 text-3xl sm:text-4xl">Products</h1><p className="mt-2 text-xs text-[#777168]">Set final price and jewellery pricing details from the admin panel.</p></div>
        <button type="button" onClick={startCreate} className="inline-flex items-center justify-center gap-2 bg-[#641b2a] px-5 py-3 text-[10px] tracking-[0.12em] text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#4d1420]"><Plus size={15} /> ADD PRODUCT</button>
      </div>

      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 p-3 text-xs text-green-900">{notice}</p>}

      {formOpen && (
        <section className="mt-6 border border-[#e2d4bb] bg-[#fbf9f5] p-5 shadow-[0_12px_36px_rgba(63,38,25,0.055)] sm:p-7">
          <div className="mb-5 flex items-start justify-between gap-4"><div><p className="text-[9px] tracking-[0.16em] text-[#8f6d3f]">{editing ? "EDIT CATALOGUE ITEM" : "NEW CATALOGUE ITEM"}</p><h2 className="pj-display mt-1 text-2xl">{editing ? "Edit product" : "Add product"}</h2></div><button type="button" aria-label="Close product form" onClick={() => setFormOpen(false)} className="p-2"><X size={18} /></button></div>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <label className="text-xs">Product name<input className={field} required value={form.name} onChange={(event) => { updateField("name", event.target.value); if (!editing) updateField("slug", makeSlug(event.target.value)); }} /></label>
            <label className="text-xs">SKU<input className={field} required value={form.sku} onChange={(event) => updateField("sku", event.target.value)} /></label>
            <label className="text-xs">Slug<input className={field} required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={form.slug} onChange={(event) => updateField("slug", makeSlug(event.target.value))} /></label>
            <label className="text-xs">Material<input className={field} value={form.material} onChange={(event) => updateField("material", event.target.value)} placeholder="22K Yellow Gold" /></label>
            <label className="text-xs">Metal type<select className={field} value={form.metal_type} onChange={(event) => updateField("metal_type", event.target.value)}><option value="gold">Gold</option><option value="silver">Silver</option><option value="diamond">Diamond</option><option value="other">Other</option></select></label>
            <label className="text-xs">Purity<input className={field} value={form.purity} onChange={(event) => updateField("purity", event.target.value)} placeholder="22K / 925 Silver" /></label>
            <label className="text-xs">Weight (grams)<input className={field} type="number" min="0" step="0.001" value={form.weight_grams} onChange={(event) => updateField("weight_grams", event.target.value)} /></label>
            <label className="text-xs">Gold/silver rate per gram<input className={field} type="number" min="0" step="0.01" value={form.metal_rate_per_gram} onChange={(event) => updateField("metal_rate_per_gram", event.target.value)} /></label>
            <label className="text-xs">Making charge<input className={field} type="number" min="0" step="0.01" value={form.making_charge} onChange={(event) => updateField("making_charge", event.target.value)} /></label>
            <label className="text-xs">Making charge type<select className={field} value={form.making_charge_type} onChange={(event) => updateField("making_charge_type", event.target.value)}><option value="fixed">Fixed amount</option><option value="percentage">Percentage</option></select></label>
            <label className="text-xs">Final price (admin-set)<input className={field} type="number" min="0" step="0.01" required value={form.price} onChange={(event) => updateField("price", event.target.value)} /></label>
            <label className="text-xs">Sale price (optional)<input className={field} type="number" min="0" step="0.01" value={form.sale_price} onChange={(event) => updateField("sale_price", event.target.value)} /></label>
            <label className="text-xs">Stock quantity<input className={field} type="number" min="0" step="1" value={form.stock_quantity} onChange={(event) => updateField("stock_quantity", event.target.value)} /></label>
            <label className="text-xs">Low stock threshold<input className={field} type="number" min="0" step="1" value={form.low_stock_threshold} onChange={(event) => updateField("low_stock_threshold", event.target.value)} /></label>
            <label className="text-xs">Publication status<select className={field} value={form.status} onChange={(event) => updateField("status", event.target.value)}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
            <label className="text-xs sm:col-span-2">Primary image URL<input className={field} type="url" value={form.primary_image_url} onChange={(event) => updateField("primary_image_url", event.target.value)} placeholder="https://..." /></label>
            <label className="text-xs sm:col-span-2 xl:col-span-3">Description<textarea className={field + " min-h-20 resize-y"} value={form.description} onChange={(event) => updateField("description", event.target.value)} /></label>
            <fieldset className="border border-[#d9d0c3] bg-[#fffdf9] p-3 sm:col-span-2 xl:col-span-3"><legend className="px-1 text-xs">Categories</legend><div className="flex flex-wrap gap-x-5 gap-y-2">{categories.map((category) => <label key={category.id} className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.category_ids.includes(category.id)} onChange={(event) => updateField("category_ids", event.target.checked ? [...form.category_ids, category.id] : form.category_ids.filter((id) => id !== category.id))} />{category.name}</label>)}</div></fieldset>
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.is_active} onChange={(event) => updateField("is_active", event.target.checked)} />Active on storefront when published</label>
            <div className="flex gap-3 sm:col-span-2 xl:col-span-3"><button disabled={busy} className="bg-[#641b2a] px-5 py-3 text-[10px] tracking-[0.12em] text-white transition hover:bg-[#4d1420] disabled:opacity-50">{busy ? "SAVING..." : editing ? "SAVE CHANGES" : "CREATE PRODUCT"}</button><button type="button" onClick={() => setFormOpen(false)} className="border border-[#d9d0c3] px-5 py-3 text-[10px] tracking-[0.12em] transition hover:border-[#641b2a]">CANCEL</button></div>
          </form>
          <p className="mt-4 text-[10px] leading-5 text-[#777168]">Metal rate, weight, and making charge are saved for admin reference. The final selling price is entered separately; no pricing formula is applied automatically.</p>
        </section>
      )}

      <div className="my-6 flex flex-col gap-3 sm:flex-row"><label className="flex flex-1 items-center gap-2 border border-[#e7e2d9] bg-[#fffdf9] px-3"><Search size={16} className="text-[#93856d]" /><span className="sr-only">Search products</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product name" className="w-full py-3 text-xs outline-none" /></label><label className="sr-only" htmlFor="product-status">Filter by status</label><select id="product-status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="border border-[#e7e2d9] bg-[#fffdf9] px-3 py-3 text-xs"><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option></select></div>

      <div className="mb-2 text-[10px] text-[#777168]">{visibleCount} products shown</div>
      <div className="overflow-x-auto border border-[#e7e2d9] bg-[#fffdf9] shadow-[0_8px_28px_rgba(63,38,25,0.035)]"><table className="w-full min-w-[850px] text-left text-xs">
        <thead className="bg-[#fbf9f5] text-[9px] tracking-[0.12em] text-[#777168]"><tr><th className="px-4 py-4">PRODUCT</th><th className="px-4 py-4">SKU</th><th className="px-4 py-4">FINAL PRICE</th><th className="px-4 py-4">STOCK</th><th className="px-4 py-4">STATUS</th><th className="px-4 py-4">ACTIONS</th></tr></thead>
        <tbody>{loading ? <tr><td colSpan={6} className="px-5 py-8 text-center text-[#777168]">Loading products...</td></tr> : products.length === 0 ? <tr><td colSpan={6} className="px-5 py-8 text-center text-[#777168]">No products found.</td></tr> : products.map((product) => <tr key={product.id} className="border-t border-[#eee9e0]"><td className="px-4 py-3"><div className="flex items-center gap-3">{product.primary_image_url ? <img src={product.primary_image_url} alt="" className="h-12 w-12 object-cover" /> : <div className="h-12 w-12 bg-[#f3eee5]" />}<span className="font-medium">{product.name}</span></div></td><td className="px-4 py-4 text-[#777168]">{product.sku}</td><td className="px-4 py-4">{formatPrice(Number(product.sale_price ?? product.price))}</td><td className="px-4 py-4">{product.stock_quantity <= product.low_stock_threshold ? <span className="text-amber-800">{product.stock_quantity} · Low</span> : product.stock_quantity}</td><td className="px-4 py-4 capitalize">{product.status}</td><td className="px-4 py-4"><div className="flex gap-2"><button type="button" aria-label={"Edit " + product.name} onClick={() => startEdit(product)} className="border border-[#e7e2d9] p-2 hover:border-[#641b2a]"><Pencil size={14} /></button><button type="button" aria-label={"Delete " + product.name} onClick={() => void removeProduct(product)} className="border border-[#e7e2d9] p-2 hover:border-red-300 hover:text-red-700"><Trash2 size={14} /></button></div></td></tr>)}</tbody>
      </table></div>
    </main>
  );
}
