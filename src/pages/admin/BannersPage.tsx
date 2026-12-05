import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { createCmsRecord, deleteCmsRecord, listCms, updateCmsRecord } from "../../features/admin/cmsApi";

type Banner = {
  id: string; internal_name: string; desktop_image_url: string; mobile_image_url: string | null;
  headline: string | null; subtitle: string | null; cta_label: string | null; cta_url: string | null;
  placement: string; display_order: number; starts_at: string | null; ends_at: string | null; is_active: boolean;
};
type BannerForm = Omit<Banner, "id" | "starts_at" | "ends_at" | "mobile_image_url"> & { mobile_image_url: string; starts_at: string; ends_at: string };
const blank: BannerForm = { internal_name: "", desktop_image_url: "", mobile_image_url: "", headline: "", subtitle: "", cta_label: "SHOP NOW", cta_url: "/collections", placement: "homepage", display_order: 0, starts_at: "", ends_at: "", is_active: false };
const field = "mt-1 w-full border border-[#d9d0c3] bg-white px-3 py-2.5 text-xs";

function dateInput(value: string | null) {
  return value ? new Date(value).toISOString().slice(0, 16) : "";
}

export default function BannersPage() {
  const [rows, setRows] = useState<Banner[]>([]);
  const [form, setForm] = useState<BannerForm>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const result = await listCms<Banner>("banners");
    setRows(result.data ?? []);
    setError(result.error ?? "");
  }
  useEffect(() => { void load(); }, []);

  function edit(row: Banner) {
    setEditing(row.id);
    setForm({ ...row, mobile_image_url: row.mobile_image_url ?? "", headline: row.headline ?? "", subtitle: row.subtitle ?? "", cta_label: row.cta_label ?? "", cta_url: row.cta_url ?? "", starts_at: dateInput(row.starts_at), ends_at: dateInput(row.ends_at) });
    setOpen(true);
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const payload = { ...form, starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null, ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null, mobile_image_url: form.mobile_image_url || null };
    const result = editing ? await updateCmsRecord<Banner>("banners", editing, payload) : await createCmsRecord<Banner>("banners", payload);
    setBusy(false);
    if (result.error) { setError(result.error); return; }
    setOpen(false); setNotice(editing ? "Banner updated." : "Banner created."); await load();
  }

  async function remove(row: Banner) {
    if (!window.confirm("Delete banner " + row.internal_name + "?")) return;
    const result = await deleteCmsRecord("banners", row.id);
    if (result.error) setError(result.error); else { setNotice("Banner deleted."); await load(); }
  }

  return (
    <main>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[9px] tracking-[0.18em] text-[#93856d]">HOMEPAGE CMS</p><h1 className="pj-display mt-2 text-3xl sm:text-4xl">Hero banners</h1><p className="mt-2 text-xs text-[#777168]">Set image, message, CTA, display order, and schedule.</p></div><button type="button" onClick={() => { setEditing(null); setForm(blank); setOpen(true); }} className="inline-flex items-center justify-center gap-2 bg-[#252622] px-4 py-3 text-[10px] tracking-[0.12em] text-white"><Plus size={15} /> ADD BANNER</button></div>
      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 p-3 text-xs text-green-900">{notice}</p>}
      {open && <section className="mt-6 border border-[#d9d0c3] bg-[#f7f6f2] p-5 sm:p-7">
        <div className="mb-5 flex justify-between"><h2 className="pj-display text-2xl">{editing ? "Edit banner" : "Add banner"}</h2><button type="button" onClick={() => setOpen(false)} aria-label="Close banner form"><X size={18} /></button></div>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs">Internal name<input required className={field} value={form.internal_name} onChange={(e) => setForm({ ...form, internal_name: e.target.value })} /></label>
          <label className="text-xs">Display order<input type="number" min="0" className={field} value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} /></label>
          <label className="text-xs sm:col-span-2">Desktop image URL<input required type="url" className={field} value={form.desktop_image_url} onChange={(e) => setForm({ ...form, desktop_image_url: e.target.value })} /></label>
          <label className="text-xs sm:col-span-2">Mobile image URL (optional)<input type="url" className={field} value={form.mobile_image_url} onChange={(e) => setForm({ ...form, mobile_image_url: e.target.value })} /></label>
          <label className="text-xs">Headline<input className={field} value={form.headline ?? ""} onChange={(e) => setForm({ ...form, headline: e.target.value })} /></label>
          <label className="text-xs">Subtitle<input className={field} value={form.subtitle ?? ""} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></label>
          <label className="text-xs">CTA label<input className={field} value={form.cta_label ?? ""} onChange={(e) => setForm({ ...form, cta_label: e.target.value })} /></label>
          <label className="text-xs">CTA URL<input className={field} value={form.cta_url ?? ""} onChange={(e) => setForm({ ...form, cta_url: e.target.value })} /></label>
          <label className="text-xs">Start date<input type="datetime-local" className={field} value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} /></label>
          <label className="text-xs">End date<input type="datetime-local" className={field} value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} /></label>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />Active</label>
          <div className="flex gap-3 sm:col-span-2"><button disabled={busy} className="bg-[#252622] px-5 py-3 text-[10px] tracking-[0.12em] text-white">{busy ? "SAVING..." : editing ? "SAVE CHANGES" : "CREATE BANNER"}</button><button type="button" onClick={() => setOpen(false)} className="border border-[#d9d0c3] px-5 py-3 text-[10px]">CANCEL</button></div>
        </form>
      </section>}
      <div className="mt-6 space-y-3">{rows.map((row) => <article key={row.id} className="flex flex-col gap-4 border border-[#e7e2d9] bg-white p-4 sm:flex-row sm:items-center">
        <img src={row.desktop_image_url} alt="" className="h-24 w-full object-cover sm:w-40" />
        <div className="min-w-0 flex-1"><p className="text-[9px] tracking-[0.14em] text-[#8f6d3f]">{row.is_active ? "ACTIVE" : "INACTIVE"} · ORDER {row.display_order}</p><h2 className="pj-display mt-1 text-xl">{row.headline || row.internal_name}</h2><p className="mt-1 truncate text-xs text-[#777168]">{row.subtitle}</p><p className="mt-2 text-[10px] text-[#777168]">{row.starts_at ? new Date(row.starts_at).toLocaleString("en-IN") : "No start date"} · {row.ends_at ? new Date(row.ends_at).toLocaleString("en-IN") : "No end date"}</p></div>
        <div className="flex gap-2"><button type="button" onClick={() => edit(row)} aria-label="Edit banner" className="border border-[#e7e2d9] p-2"><Pencil size={14} /></button><button type="button" onClick={() => void remove(row)} aria-label="Delete banner" className="border border-[#e7e2d9] p-2 hover:text-red-700"><Trash2 size={14} /></button></div>
      </article>)}</div>
    </main>
  );
}
