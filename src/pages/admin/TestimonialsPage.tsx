import { useEffect, useState, type FormEvent } from "react";
import { Check, Plus, Trash2, X } from "lucide-react";
import { createCmsRecord, deleteCmsRecord, listCms, updateCmsRecord } from "../../features/admin/cmsApi";

type Testimonial = { id: string; customer_display_name: string; content: string; rating: number | null; image_url: string | null; source: string | null; display_order: number; approval_status: "pending" | "approved" | "rejected" | "hidden"; created_at: string };
const blank = { customer_display_name: "", content: "", rating: "", image_url: "", source: "Store", display_order: 0 };
const field = "mt-1 w-full border border-[#d9d0c3] bg-white px-3 py-2.5 text-xs";

export default function TestimonialsPage() {
  const [rows, setRows] = useState<Testimonial[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const result = await listCms<Testimonial>("testimonials");
    setRows(result.data ?? []);
    setError(result.error ?? "");
  }
  useEffect(() => { void load(); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const result = await createCmsRecord<Testimonial>("testimonials", {
      ...form, rating: form.rating ? Number(form.rating) : null,
      image_url: form.image_url || null, approval_status: "pending",
    });
    if (result.error) setError(result.error);
    else { setOpen(false); setForm(blank); setNotice("Testimonial saved as pending moderation."); await load(); }
  }

  async function setStatus(row: Testimonial, status: Testimonial["approval_status"]) {
    setBusyId(row.id); setError("");
    const result = await updateCmsRecord<Testimonial>("testimonials", row.id, { approval_status: status });
    setBusyId("");
    if (result.error) setError(result.error); else { setNotice("Moderation status updated."); await load(); }
  }

  async function remove(row: Testimonial) {
    if (!window.confirm("Delete this testimonial?")) return;
    const result = await deleteCmsRecord("testimonials", row.id);
    if (result.error) setError(result.error); else { setNotice("Testimonial deleted."); await load(); }
  }

  return (
    <main>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[9px] tracking-[0.18em] text-[#93856d]">HOMEPAGE CMS</p><h1 className="pj-display mt-2 text-3xl sm:text-4xl">Testimonials</h1><p className="mt-2 text-xs text-[#777168]">Only approved testimonials appear on the storefront.</p></div><button type="button" onClick={() => setOpen(true)} className="inline-flex items-center justify-center gap-2 bg-[#252622] px-4 py-3 text-[10px] tracking-[0.12em] text-white"><Plus size={15} /> ADD TESTIMONIAL</button></div>
      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 p-3 text-xs text-green-900">{notice}</p>}
      {open && <section className="mt-6 border border-[#d9d0c3] bg-[#f7f6f2] p-5"><div className="mb-4 flex justify-between"><h2 className="pj-display text-2xl">New testimonial</h2><button type="button" onClick={() => setOpen(false)} aria-label="Close form"><X size={18} /></button></div><form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs">Display name<input required className={field} value={form.customer_display_name} onChange={(e) => setForm({ ...form, customer_display_name: e.target.value })} /></label>
        <label className="text-xs">Rating<select className={field} value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}><option value="">No rating</option><option value="5">5</option><option value="4">4</option><option value="3">3</option><option value="2">2</option><option value="1">1</option></select></label>
        <label className="text-xs sm:col-span-2">Testimonial<textarea required className={field + " min-h-24"} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></label>
        <label className="text-xs">Image URL (optional)<input type="url" className={field} value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} /></label>
        <label className="text-xs">Source<input className={field} value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} /></label>
        <button className="bg-[#252622] px-5 py-3 text-[10px] tracking-[0.12em] text-white sm:col-span-2">SAVE PENDING TESTIMONIAL</button>
      </form></section>}
      <div className="mt-6 space-y-3">{rows.map((row) => <article key={row.id} className="border border-[#e7e2d9] bg-white p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row"><div><div className="flex flex-wrap items-center gap-2"><h2 className="pj-display text-xl">{row.customer_display_name}</h2><span className="bg-[#f3eee5] px-2 py-1 text-[9px] uppercase tracking-[0.1em]">{row.approval_status}</span>{row.rating && <span className="text-xs text-[#8f6d3f]">{row.rating}/5</span>}</div><p className="mt-3 max-w-3xl text-sm leading-6 text-[#777168]">{row.content}</p><p className="mt-2 text-[10px] text-[#93856d]">{row.source || "Customer"} · {new Date(row.created_at).toLocaleDateString("en-IN")}</p></div>
          <div className="flex flex-wrap items-start gap-2"><button disabled={busyId === row.id} type="button" onClick={() => void setStatus(row, "approved")} className="inline-flex items-center gap-1 border border-[#d9d0c3] px-3 py-2 text-[9px]"><Check size={12} /> APPROVE</button><button disabled={busyId === row.id} type="button" onClick={() => void setStatus(row, "rejected")} className="border border-[#d9d0c3] px-3 py-2 text-[9px]">REJECT</button><button type="button" onClick={() => void remove(row)} aria-label="Delete testimonial" className="border border-[#d9d0c3] p-2"><Trash2 size={13} /></button></div>
        </div>
      </article>)}</div>
    </main>
  );
}
