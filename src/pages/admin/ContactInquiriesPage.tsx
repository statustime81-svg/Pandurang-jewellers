import { useCallback, useEffect, useState } from "react";
import {
  listContactInquiries,
  updateContactInquiryStatus,
  type ContactInquiry,
  type ContactInquiryStatus,
} from "../../features/admin/contactInquiriesApi";

const statusLabels: Record<ContactInquiryStatus, string> = {
  new: "New",
  in_progress: "In progress",
  resolved: "Resolved",
};

export default function ContactInquiriesPage() {
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    const result = await listContactInquiries();
    setInquiries(result.data);
    setError(result.error ?? "");
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadInquiries();
  }, [loadInquiries]);

  async function changeStatus(id: string, status: ContactInquiryStatus) {
    setSavingId(id);
    setError("");
    const result = await updateContactInquiryStatus(id, status);
    if (result.error || !result.data) {
      setError(result.error ?? "Could not update this enquiry.");
    } else {
      setInquiries((current) => current.map((item) => item.id === id ? result.data! : item));
    }
    setSavingId(null);
  }

  const newCount = inquiries.filter((item) => item.status === "new").length;

  return (
    <main>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[9px] tracking-[0.18em] text-[#93856d]">CUSTOMER CARE</p>
          <h1 className="pj-display mt-2 text-3xl sm:text-4xl">Contact enquiries</h1>
          <p className="mt-2 text-xs text-[#777168]">Questions submitted through the storefront contact form.</p>
        </div>
        <div className="border border-[#e8e0d4] bg-white px-4 py-3 text-xs">
          <span className="text-[#777168]">New enquiries </span>
          <strong className="ml-1 text-[#6a2b30]">{newCount}</strong>
        </div>
      </div>

      {error && <p role="alert" className="mb-4 border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">{error}</p>}

      <div className="overflow-hidden border border-[#e7e2d9] bg-white">
        {loading ? (
          <p className="px-5 py-10 text-center text-xs text-[#777168]">Loading enquiries…</p>
        ) : inquiries.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <h2 className="pj-display text-xl">No enquiries yet</h2>
            <p className="mt-2 text-xs text-[#777168]">New customer questions will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#eee9e0]">
            {inquiries.map((inquiry) => (
              <article className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_180px]" key={inquiry.id}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 className="text-sm font-semibold text-[#302d29]">{inquiry.customer_name}</h2>
                    <span className="text-[10px] text-[#8f6d3f]">{inquiry.topic}</span>
                    <time className="text-[10px] text-[#93856d]" dateTime={inquiry.created_at}>
                      {new Date(inquiry.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </time>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#777168]">
                    <a className="hover:text-[#8f6d3f]" href={`mailto:${encodeURIComponent(inquiry.email)}`}>{inquiry.email}</a>
                    {inquiry.phone && <a className="hover:text-[#8f6d3f]" href={`tel:${inquiry.phone}`}>{inquiry.phone}</a>}
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-[#55483f]">{inquiry.message}</p>
                </div>
                <label className="text-[9px] font-medium uppercase tracking-[0.12em] text-[#777168]">
                  Status
                  <select
                    aria-label={`Status for ${inquiry.customer_name}`}
                    className="mt-2 w-full border border-[#e4dacb] bg-[#fbf8f3] px-3 py-2.5 text-xs font-normal normal-case tracking-normal text-[#302d29] outline-none focus:border-[#b9915b]"
                    disabled={savingId === inquiry.id}
                    onChange={(event) => void changeStatus(inquiry.id, event.target.value as ContactInquiryStatus)}
                    value={inquiry.status}
                  >
                    {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                  {savingId === inquiry.id && <span className="mt-1 block text-[9px] normal-case tracking-normal">Saving…</span>}
                </label>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
