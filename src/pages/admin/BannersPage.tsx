import { requestUpload, uploadSignedMedia } from "../../features/admin/mediaApi";
import { supabase } from "../../lib/supabaseClient";
import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { createCmsRecord, deleteCmsRecord, listCms, updateCmsRecord } from "../../features/admin/cmsApi";

type Banner = {
  id: string; internal_name: string; desktop_image_url: string; mobile_image_url: string | null;
  eyebrow: string | null; headline: string | null; tagline: string | null; subtitle: string | null; cta_label: string | null; cta_url: string | null;
  placement: string; display_order: number; starts_at: string | null; ends_at: string | null; is_active: boolean;
};
type BannerForm = Omit<Banner, "id" | "starts_at" | "ends_at" | "mobile_image_url"> & { mobile_image_url: string; starts_at: string; ends_at: string };
const blank: BannerForm = { internal_name: "", desktop_image_url: "", mobile_image_url: "", eyebrow: "", headline: "", tagline: "", subtitle: "", cta_label: "", cta_url: "", placement: "homepage", display_order: 0, starts_at: "", ends_at: "", is_active: false };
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

  const [uploading, setUploading] = useState(false);

  async function uploadImage(key: "desktop_image_url" | "mobile_image_url", file: File) {
    setError("");
    setNotice("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || !file.size || file.size > 8 * 1024 * 1024) {
      setError("Choose a JPG, PNG or WebP image up to 8 MB.");
      return;
    }
    setUploading(true);
    try {
      if (!supabase) throw new Error("Supabase is not configured.");
      const ticket = await requestUpload({ folder: "banners", name: file.name, contentType: file.type, sizeBytes: file.size });
      if (!ticket.data || ticket.error) throw new Error(ticket.error || "Could not start the upload.");
      const result = await uploadSignedMedia(file, ticket.data);
      if (result.error) throw new Error(result.error);
      const { data } = supabase.storage.from(ticket.data.bucket).getPublicUrl(ticket.data.path);
      setForm(current => ({ ...current, [key]: data.publicUrl }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function load() {
    const result = await listCms<Banner>("banners");
    setRows(result.data ?? []);
    setError(result.error ?? "");
  }
  useEffect(() => { void load(); }, []);

  function edit(row: Banner) {
    setEditing(row.id);
    setForm({ ...row, mobile_image_url: row.mobile_image_url ?? "", eyebrow: row.eyebrow ?? "", headline: row.headline ?? "", tagline: row.tagline ?? "", subtitle: row.subtitle ?? "", cta_label: row.cta_label ?? "", cta_url: row.cta_url ?? "", starts_at: dateInput(row.starts_at), ends_at: dateInput(row.ends_at) });
    setOpen(true);
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading || busy) return;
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
    <main aria-busy={uploading || busy}>
      {uploading && <p role="status" className="p-3 text-sm text-[#4a1c20]">Uploading banner image…</p>}
      <div inert={uploading || busy}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[9px] tracking-[0.18em] text-[#93856d]">HOMEPAGE CMS</p><h1 className="pj-display mt-2 text-3xl text-[#4a1c20] sm:text-4xl">Hero banners</h1><p className="mt-2 text-xs text-[#777168]">Manage every hero image and text field shown on the storefront.</p></div><button type="button" onClick={() => { setEditing(null); setForm(blank); setOpen(true); }} className="inline-flex items-center justify-center gap-2 bg-[#4a1c20] px-4 py-3 text-[10px] tracking-[0.12em] text-white transition hover:bg-[#6a2b30]"><Plus size={15} /> ADD BANNER</button></div>
      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 p-3 text-xs text-green-900">{notice}</p>}
      {open && <section className="mt-6 border border-[#d9d0c3] bg-[#f7f6f2] p-5 sm:p-7">
        <div className="mb-5 flex justify-between"><h2 className="pj-display text-2xl">{editing ? "Edit banner" : "Add banner"}</h2><button type="button" onClick={() => setOpen(false)} aria-label="Close banner form"><X size={18} /></button></div>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs">Internal name<input required className={field} value={form.internal_name} onChange={(e) => setForm({ ...form, internal_name: e.target.value })} /></label>
          <label className="text-xs">Display order<input type="number" min="0" className={field} value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} /></label>
          {(["desktop_image_url", "mobile_image_url"] as const).map(key => (
            <fieldset key={key} className="min-w-0 rounded-lg border border-[#d9d0c3] p-4">
              <legend className="px-2 text-sm font-medium text-[#4a1c20]">{key === "desktop_image_url" ? "Desktop banner" : "Mobile banner (optional)"}</legend>
              <label className="block text-xs">Choose image (JPG, PNG or WebP, up to 8 MB)
                <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full text-xs" onChange={event => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (file) void uploadImage(key, file);
                }} />
              </label>
              <label className="mt-4 block text-xs">Image URL
                <input required={key === "desktop_image_url"} type="url" pattern="https?://.+" title="Choose an image above or enter an http or https image link" placeholder="https://…" className={field} value={form[key]} onChange={event => setForm({ ...form, [key]: event.target.value })} />
              </label>
              {/^https?:\/\//i.test(form[key]) && <img src={form[key]} alt="Banner preview" className="mt-3 h-28 w-full rounded object-contain" />}
            </fieldset>
          ))}
          <label className="text-xs">Eyebrow / small heading<input className={field} value={form.eyebrow ?? ""} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} placeholder="THE SILVER EDIT" /></label>
          <label className="text-xs">Headline<input className={field} value={form.headline ?? ""} onChange={(e) => setForm({ ...form, headline: e.target.value })} /></label>
          <label className="text-xs">Tagline / highlighted line<input className={field} value={form.tagline ?? ""} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Made for every moment" /></label>
          <label className="text-xs sm:col-span-2">Subtitle<textarea rows={3} className={field} value={form.subtitle ?? ""} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></label>
          <label className="text-xs">CTA label<input className={field} value={form.cta_label ?? ""} onChange={(e) => setForm({ ...form, cta_label: e.target.value })} /></label>
          <label className="text-xs">CTA URL<input className={field} value={form.cta_url ?? ""} onChange={(e) => setForm({ ...form, cta_url: e.target.value })} placeholder="/collections/silver" /></label>
          <label className="text-xs">Start date<input type="datetime-local" className={field} value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} /></label>
          <label className="text-xs">End date<input type="datetime-local" className={field} value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} /></label>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />Active</label>
          <div className="flex gap-3 sm:col-span-2"><button disabled={busy} className="bg-[#252622] px-5 py-3 text-[10px] tracking-[0.12em] text-white">{busy ? "SAVING..." : editing ? "SAVE CHANGES" : "CREATE BANNER"}</button><button type="button" onClick={() => setOpen(false)} className="border border-[#d9d0c3] px-5 py-3 text-[10px]">CANCEL</button></div>
        </form>
      </section>}
      <div className="mt-6 space-y-3">{rows.map((row) => <article key={row.id} className="group flex flex-col gap-4 overflow-hidden rounded-xl border border-[#e7e2d9] bg-white p-4 shadow-[0_8px_24px_rgba(55,32,20,.04)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(55,32,20,.09)] sm:flex-row sm:items-center">
        <img src={row.desktop_image_url} alt={row.headline || row.internal_name} className="h-32 w-full rounded-lg object-cover sm:w-52" />
        <div className="min-w-0 flex-1"><p className="text-[9px] tracking-[0.14em] text-[#8f6d3f]">{row.is_active ? "ACTIVE" : "INACTIVE"} · ORDER {row.display_order}</p><p className="mt-2 text-[9px] uppercase tracking-[0.2em] text-[#8f6d3f]">{row.eyebrow}</p><h2 className="pj-display mt-1 text-xl text-[#4a1c20]">{row.headline || row.internal_name}</h2>{row.tagline && <p className="mt-1 font-serif italic text-[#9a6c2b]">{row.tagline}</p>}<p className="mt-1 truncate text-xs text-[#777168]">{row.subtitle}</p><p className="mt-2 text-[10px] text-[#777168]">{row.starts_at ? new Date(row.starts_at).toLocaleString("en-IN") : "No start date"} · {row.ends_at ? new Date(row.ends_at).toLocaleString("en-IN") : "No end date"}</p></div>
        <div className="flex gap-2"><button type="button" onClick={() => edit(row)} aria-label="Edit banner" className="border border-[#e7e2d9] p-2"><Pencil size={14} /></button><button type="button" onClick={() => void remove(row)} aria-label="Delete banner" className="border border-[#e7e2d9] p-2 hover:text-red-700"><Trash2 size={14} /></button></div>
      </article>)}</div>
      </div>
    </main>
  );
}
