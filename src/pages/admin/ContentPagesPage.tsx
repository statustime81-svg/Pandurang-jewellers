import { useEffect, useState, type FormEvent } from "react";
import { FilePlus2, Pencil, X } from "lucide-react";
import { createCmsRecord, listCms, updateCmsRecord } from "../../features/admin/cmsApi";

type ContentPage = { id: string; title: string; slug: string; content: string; status: "draft" | "published"; seo_title: string | null; seo_description: string | null; updated_at: string };
type PageForm = { title: string; slug: string; content: string; status: "draft" | "published"; seo_title: string; seo_description: string };
const blank: PageForm = { title: "", slug: "", content: "", status: "draft", seo_title: "", seo_description: "" };
const field = "mt-1 w-full border border-[#d9d0c3] bg-white px-3 py-2.5 text-xs";

function toForm(page: ContentPage): PageForm {
  return { title: page.title, slug: page.slug, content: page.content, status: page.status, seo_title: page.seo_title ?? "", seo_description: page.seo_description ?? "" };
}

export default function ContentPagesPage() {
  const [rows, setRows] = useState<ContentPage[]>([]);
  const [form, setForm] = useState<PageForm>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const result = await listCms<ContentPage>("pages");
    setRows(result.data ?? []);
    setError(result.error ?? "");
  }
  useEffect(() => { void load(); }, []);

  function slugify(value: string) {
    return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function edit(page: ContentPage) {
    setEditing(page.id); setForm(toForm(page)); setOpen(true); setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const result = editing
      ? await updateCmsRecord<ContentPage>("pages", editing, form as unknown as Record<string, unknown>)
      : await createCmsRecord<ContentPage>("pages", form as unknown as Record<string, unknown>);
    setBusy(false);
    if (result.error) setError(result.error);
    else { setOpen(false); setNotice(editing ? "Page updated." : "Page created."); await load(); }
  }

  return (
    <main>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[9px] tracking-[0.18em] text-[#93856d]">STORE CONTENT</p><h1 className="pj-display mt-2 text-3xl sm:text-4xl">Content pages</h1><p className="mt-2 text-xs text-[#777168]">Manage editable FAQ, shipping, returns, privacy, and terms content.</p></div><button type="button" onClick={() => { setEditing(null); setForm(blank); setOpen(true); }} className="inline-flex items-center gap-2 bg-[#252622] px-4 py-3 text-[10px] tracking-[0.12em] text-white"><FilePlus2 size={14} /> NEW PAGE</button></div>
      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 p-3 text-xs text-green-900">{notice}</p>}
      {open && <section className="mt-6 border border-[#d9d0c3] bg-[#f7f6f2] p-5 sm:p-7">
        <div className="mb-5 flex justify-between"><h2 className="pj-display text-2xl">{editing ? "Edit page" : "Create page"}</h2><button type="button" onClick={() => setOpen(false)} aria-label="Close content form"><X size={18} /></button></div>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs">Page title<input required className={field} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, ...(!editing ? { slug: slugify(e.target.value) } : {}) })} /></label>
          <label className="text-xs">Slug<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" className={field} value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} /></label>
          <label className="text-xs">Status<select className={field} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PageForm["status"] })}><option value="draft">Draft</option><option value="published">Published</option></select></label>
          <label className="text-xs">SEO title<input className={field} value={form.seo_title} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} /></label>
          <label className="text-xs sm:col-span-2">Page content<textarea className={field + " min-h-56 resize-y"} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></label>
          <label className="text-xs sm:col-span-2">SEO description<textarea className={field + " min-h-16 resize-y"} value={form.seo_description} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} /></label>
          <button disabled={busy} className="bg-[#252622] px-5 py-3 text-[10px] tracking-[0.12em] text-white">{busy ? "SAVING..." : editing ? "SAVE PAGE" : "CREATE PAGE"}</button>
        </form>
      </section>}
      <div className="mt-6 overflow-x-auto border border-[#e7e2d9] bg-white"><table className="w-full min-w-[650px] text-left text-xs"><thead className="bg-[#f7f6f2] text-[9px] tracking-[0.12em] text-[#777168]"><tr><th className="px-5 py-4">PAGE</th><th className="px-5 py-4">SLUG</th><th className="px-5 py-4">STATUS</th><th className="px-5 py-4">UPDATED</th><th className="px-5 py-4">EDIT</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id} className="border-t border-[#eee9e0]"><td className="px-5 py-4 font-medium">{row.title}</td><td className="px-5 py-4 text-[#777168]">/{row.slug}</td><td className="px-5 py-4 capitalize">{row.status}</td><td className="px-5 py-4">{new Date(row.updated_at).toLocaleDateString("en-IN")}</td><td className="px-5 py-4"><button type="button" onClick={() => edit(row)} className="border border-[#e7e2d9] p-2"><Pencil size={14} /></button></td></tr>)}</tbody></table></div>
    </main>
  );
}
