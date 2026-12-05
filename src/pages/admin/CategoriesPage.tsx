import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { createCategory, deleteCategory, getCategories, updateCategory, type AdminCategory } from "../../features/admin/adminApi";

type CategoryForm = { name: string; slug: string; description: string; image_url: string; parent_id: string; sort_order: string; seo_title: string; seo_description: string; is_active: boolean };
const emptyForm: CategoryForm = { name: "", slug: "", description: "", image_url: "", parent_id: "", sort_order: "0", seo_title: "", seo_description: "", is_active: true };
const field = "mt-1 w-full border border-[#ded3c2] bg-[#fbf9f5] px-3 py-2.5 text-xs outline-none transition focus:border-[#8f6d3f] focus:ring-2 focus:ring-[#641b2a]/15";

function toForm(category: AdminCategory): CategoryForm {
  return { name: category.name, slug: category.slug, description: category.description ?? "", image_url: category.image_url ?? "", parent_id: category.parent_id ?? "", sort_order: String(category.sort_order), seo_title: category.seo_title ?? "", seo_description: category.seo_description ?? "", is_active: category.is_active };
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadCategories() {
    setLoading(true);
    const result = await getCategories();
    setCategories(result.data ?? []);
    setError(result.error ?? "");
    setLoading(false);
  }

  useEffect(() => { void loadCategories(); }, []);

  function updateField<K extends keyof CategoryForm>(key: K, value: CategoryForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function slugify(value: string) {
    return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function startCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  function startEdit(category: AdminCategory) {
    setEditing(category);
    setForm(toForm(category));
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const payload = { ...form, name: form.name.trim(), slug: form.slug.trim(), description: form.description.trim(), image_url: form.image_url.trim(), parent_id: form.parent_id || null, sort_order: Number(form.sort_order), seo_title: form.seo_title.trim(), seo_description: form.seo_description.trim() };
    const result = editing ? await updateCategory(editing.id, payload) : await createCategory(payload);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setFormOpen(false);
    setNotice(editing ? "Category updated." : "Category created.");
    await loadCategories();
  }

  async function removeCategory(category: AdminCategory) {
    if (!window.confirm("Delete category " + category.name + "? Categories linked to products or child categories cannot be deleted.")) return;
    setError("");
    const result = await deleteCategory(category.id);
    if (result.error) setError(result.error);
    else {
      setNotice("Category deleted.");
      await loadCategories();
    }
  }

  return (
    <main>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[9px] tracking-[0.18em] text-[#93856d]">CATALOGUE MANAGEMENT</p><h1 className="pj-display mt-2 text-3xl sm:text-4xl">Categories</h1><p className="mt-2 text-xs text-[#777168]">Organize active and inactive storefront categories.</p></div><button type="button" onClick={startCreate} className="inline-flex items-center justify-center gap-2 bg-[#641b2a] px-5 py-3 text-[10px] tracking-[0.12em] text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#4d1420]"><Plus size={15} /> ADD CATEGORY</button></div>
      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 p-3 text-xs text-green-900">{notice}</p>}

      {formOpen && <section className="mt-6 border border-[#e2d4bb] bg-[#fbf9f5] p-5 shadow-[0_12px_36px_rgba(63,38,25,0.055)] sm:p-7">
        <div className="mb-5 flex items-start justify-between"><div><p className="text-[9px] tracking-[0.16em] text-[#8f6d3f]">{editing ? "EDIT CATEGORY" : "NEW CATEGORY"}</p><h2 className="pj-display mt-1 text-2xl">{editing ? "Edit category" : "Add category"}</h2></div><button type="button" aria-label="Close category form" onClick={() => setFormOpen(false)} className="p-2"><X size={18} /></button></div>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs">Category name<input className={field} required value={form.name} onChange={(event) => { updateField("name", event.target.value); if (!editing) updateField("slug", slugify(event.target.value)); }} /></label>
          <label className="text-xs">Slug<input className={field} required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={form.slug} onChange={(event) => updateField("slug", slugify(event.target.value))} /></label>
          <label className="text-xs">Parent category<select className={field} value={form.parent_id} onChange={(event) => updateField("parent_id", event.target.value)}><option value="">No parent</option>{categories.filter((item) => item.id !== editing?.id).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label className="text-xs">Display order<input className={field} type="number" min="0" step="1" value={form.sort_order} onChange={(event) => updateField("sort_order", event.target.value)} /></label>
          <label className="text-xs sm:col-span-2">Image URL<input className={field} type="url" value={form.image_url} onChange={(event) => updateField("image_url", event.target.value)} placeholder="https://..." /></label>
          <label className="text-xs sm:col-span-2">Description<textarea className={field + " min-h-20 resize-y"} value={form.description} onChange={(event) => updateField("description", event.target.value)} /></label>
          <label className="text-xs">SEO title<input className={field} value={form.seo_title} onChange={(event) => updateField("seo_title", event.target.value)} /></label>
          <label className="text-xs">SEO description<input className={field} value={form.seo_description} onChange={(event) => updateField("seo_description", event.target.value)} /></label>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.is_active} onChange={(event) => updateField("is_active", event.target.checked)} />Active on storefront</label>
          <div className="flex gap-3 sm:col-span-2"><button disabled={busy} className="bg-[#641b2a] px-5 py-3 text-[10px] tracking-[0.12em] text-white transition hover:bg-[#4d1420] disabled:opacity-50">{busy ? "SAVING..." : editing ? "SAVE CHANGES" : "CREATE CATEGORY"}</button><button type="button" onClick={() => setFormOpen(false)} className="border border-[#d9d0c3] px-5 py-3 text-[10px] tracking-[0.12em] transition hover:border-[#641b2a]">CANCEL</button></div>
        </form>
      </section>}

      <div className="mt-6 overflow-x-auto border border-[#e7e2d9] bg-[#fffdf9] shadow-[0_8px_28px_rgba(63,38,25,0.035)]"><table className="w-full min-w-[720px] text-left text-xs">
        <thead className="bg-[#fbf9f5] text-[9px] tracking-[0.12em] text-[#777168]"><tr><th className="px-4 py-4">CATEGORY</th><th className="px-4 py-4">SLUG</th><th className="px-4 py-4">PARENT</th><th className="px-4 py-4">ORDER</th><th className="px-4 py-4">STATUS</th><th className="px-4 py-4">ACTIONS</th></tr></thead>
        <tbody>{loading ? <tr><td colSpan={6} className="px-5 py-8 text-center text-[#777168]">Loading categories...</td></tr> : categories.length === 0 ? <tr><td colSpan={6} className="px-5 py-8 text-center text-[#777168]">No categories found.</td></tr> : categories.map((category) => <tr key={category.id} className="border-t border-[#eee9e0]"><td className="px-4 py-4 font-medium">{category.name}</td><td className="px-4 py-4 text-[#777168]">{category.slug}</td><td className="px-4 py-4">{categories.find((item) => item.id === category.parent_id)?.name ?? "—"}</td><td className="px-4 py-4">{category.sort_order}</td><td className="px-4 py-4">{category.is_active ? "Active" : "Inactive"}</td><td className="px-4 py-4"><div className="flex gap-2"><button type="button" aria-label={"Edit " + category.name} onClick={() => startEdit(category)} className="border border-[#e7e2d9] p-2 hover:border-[#641b2a]"><Pencil size={14} /></button><button type="button" aria-label={"Delete " + category.name} onClick={() => void removeCategory(category)} className="border border-[#e7e2d9] p-2 hover:border-red-300 hover:text-red-700"><Trash2 size={14} /></button></div></td></tr>)}</tbody>
      </table></div>
    </main>
  );
}
