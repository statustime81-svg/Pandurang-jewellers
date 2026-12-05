import { useEffect, useState } from "react";
import { Check, Copy, ImagePlus, Trash2 } from "lucide-react";
import { deleteMedia, listMedia, requestUpload, uploadSignedMedia, type MediaFile, type MediaFolder } from "../../features/admin/mediaApi";

const folders: { value: MediaFolder; label: string }[] = [
  { value: "products", label: "Products" },
  { value: "categories", label: "Categories" },
  { value: "banners", label: "Banners" },
  { value: "testimonials", label: "Testimonials" },
];

function prettySize(size: number) {
  if (size < 1024) return size + " B";
  if (size < 1024 * 1024) return (size / 1024).toFixed(0) + " KB";
  return (size / (1024 * 1024)).toFixed(1) + " MB";
}

export default function MediaPage() {
  const [folder, setFolder] = useState<MediaFolder>("products");
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh() {
    setLoading(true);
    const result = await listMedia(folder);
    setFiles(result.data ?? []);
    setError(result.error ?? "");
    setLoading(false);
  }

  useEffect(() => { void refresh(); }, [folder]);

  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setNotice("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Image size must be 8 MB or less.");
      return;
    }

    setUploading(true);
    const signed = await requestUpload({ folder, name: file.name, contentType: file.type, sizeBytes: file.size });
    if (signed.error || !signed.data) {
      setError(signed.error ?? "Upload could not be prepared.");
      setUploading(false);
      return;
    }
    const uploaded = await uploadSignedMedia(file, signed.data);
    setUploading(false);
    if (uploaded.error) {
      setError(uploaded.error);
      return;
    }
    setNotice("Image uploaded to the " + folder + " media folder.");
    await refresh();
  }

  async function remove(file: MediaFile) {
    if (!window.confirm("Delete this image from media storage? Product or banner records using its URL may need updating.")) return;
    const result = await deleteMedia(file.path);
    if (result.error) setError(result.error);
    else {
      setNotice("Image deleted.");
      await refresh();
    }
  }

  async function copyUrl(file: MediaFile) {
    try {
      await navigator.clipboard.writeText(file.publicUrl);
      setNotice("Public image URL copied.");
    } catch {
      setError("Could not copy the URL. Open the image in a new tab and copy it from the address bar.");
    }
  }

  return (
    <main>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-[9px] tracking-[0.18em] text-[#93856d]">STORE ASSETS</p><h1 className="pj-display mt-2 text-3xl sm:text-4xl">Media library</h1><p className="mt-2 text-xs text-[#777168]">Upload optimized product, category, banner, and testimonial images.</p></div>
        <label className={"inline-flex cursor-pointer items-center justify-center gap-2 bg-[#252622] px-4 py-3 text-[10px] tracking-[0.12em] text-white hover:bg-[#8f6d3f] " + (uploading ? "pointer-events-none opacity-60" : "")}>
          <ImagePlus size={15} />{uploading ? "UPLOADING..." : "UPLOAD IMAGE"}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} className="sr-only" disabled={uploading} />
        </label>
      </div>

      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 p-3 text-xs text-green-900">{notice}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="text-[10px] tracking-[0.1em] text-[#777168]" htmlFor="media-folder">FOLDER</label>
        <select id="media-folder" value={folder} onChange={(event) => setFolder(event.target.value as MediaFolder)} className="border border-[#e7e2d9] bg-white px-3 py-2.5 text-xs">{folders.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
        <span className="text-xs text-[#777168]">{files.length} images shown · JPEG, PNG, WebP · max 8 MB</span>
      </div>

      {loading ? <p className="py-12 text-center text-xs text-[#777168]">Loading media...</p> : files.length === 0 ? (
        <div className="mt-5 border border-dashed border-[#d9d0c3] bg-white py-16 text-center"><ImagePlus className="mx-auto text-[#b9915b]" size={24} /><p className="pj-display mt-4 text-2xl">No images in this folder yet</p><p className="mt-2 text-xs text-[#777168]">Upload an image to start your media library.</p></div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {files.map((file) => <article key={file.path} className="overflow-hidden border border-[#e7e2d9] bg-white">
            <a href={file.publicUrl} target="_blank" rel="noreferrer" className="block aspect-square bg-[#f3eee5]"><img src={file.publicUrl} alt={file.name} loading="lazy" className="h-full w-full object-cover" /></a>
            <div className="p-3"><p className="truncate text-[10px]" title={file.name}>{file.name}</p><p className="mt-1 text-[9px] text-[#777168]">{prettySize(Number(file.size) || 0)}</p><div className="mt-3 flex gap-2"><button type="button" onClick={() => void copyUrl(file)} className="flex flex-1 items-center justify-center gap-1 border border-[#e7e2d9] py-2 text-[9px] tracking-[0.08em]"><Copy size={12} /> COPY URL</button><button type="button" aria-label={"Delete " + file.name} onClick={() => void remove(file)} className="border border-[#e7e2d9] px-2 text-[#777168] hover:text-red-700"><Trash2 size={13} /></button></div></div>
          </article>)}
        </div>
      )}
      {notice.includes("copied") && <p className="sr-only"><Check size={12} /></p>}
    </main>
  );
}
