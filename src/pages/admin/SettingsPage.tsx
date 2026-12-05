import { useEffect, useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { getStoreSettings, saveStoreSettings } from "../../features/admin/cmsApi";

type StoreProfile = {
  phone: string;
  email: string;
  address: string;
  logoUrl: string;
};

type Announcement = {
  enabled: boolean;
  text: string;
};

export default function SettingsPage() {
  const [profile, setProfile] = useState<StoreProfile>({
    phone: "",
    email: "",
    address: "",
    logoUrl: "",
  });
  const [announcement, setAnnouncement] = useState<Announcement>({
    enabled: true,
    text: "",
  });
  const [socialText, setSocialText] = useState("{}");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const result = await getStoreSettings();

        if (!active) return;

        setError(result.error ?? "");

        const data = result.data ?? {};
        const savedProfile = data.store_profile as
          | Partial<StoreProfile>
          | undefined;
        const savedAnnouncement = data.announcement_bar as
          | Partial<Announcement>
          | undefined;

        setProfile((current) => ({ ...current, ...savedProfile }));
        setAnnouncement((current) => ({
          ...current,
          ...savedAnnouncement,
        }));
        setSocialText(JSON.stringify(data.social_links ?? {}, null, 2));
      } catch {
        if (active) {
          setError("Settings load nahi ho paayi. Dobara try karein.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadSettings();

    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    let socialLinks: unknown;

    try {
      socialLinks = JSON.parse(socialText);
    } catch {
      setError("Social links must be valid JSON.");
      return;
    }

    if (
      !socialLinks ||
      typeof socialLinks !== "object" ||
      Array.isArray(socialLinks)
    ) {
      setError("Social links must be a JSON object.");
      return;
    }

    setBusy(true);

    try {
      const result = await saveStoreSettings({
        store_profile: profile,
        announcement_bar: announcement,
        social_links: socialLinks,
      });

      if (result.error) {
        setError(result.error);
      } else {
        setNotice("Store settings saved.");
      }
    } catch {
      setError("Settings save nahi ho paayi. Dobara try karein.");
    } finally {
      setBusy(false);
    }
  }

  const field =
    "mt-1 w-full border border-[#d9d0c3] bg-white px-3 py-3 text-xs";

  return (
    <main>
      <div className="mb-6">
        <p className="text-[9px] tracking-[0.18em] text-[#93856d]">
          STORE CONTENT
        </p>
        <h1 className="pj-display mt-2 text-3xl sm:text-4xl">
          Store settings
        </h1>
        <p className="mt-2 text-xs text-[#777168]">
          Contact details, logo, announcement bar, and social links.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-5 border border-red-200 bg-red-50 p-3 text-xs text-red-800"
        >
          {error}
        </p>
      )}

      {notice && (
        <p
          role="status"
          className="mb-5 border border-green-200 bg-green-50 p-3 text-xs text-green-900"
        >
          {notice}
        </p>
      )}

      {loading ? (
        <p className="py-12 text-center text-xs text-[#777168]">
          Loading settings...
        </p>
      ) : (
        <form onSubmit={submit} className="max-w-3xl space-y-6">
          <section className="border border-[#e7e2d9] bg-white p-5 sm:p-7">
            <h2 className="pj-display text-2xl">Store contact</h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs">
                Phone
                <input
                  className={field}
                  value={profile.phone}
                  onChange={(event) =>
                    setProfile({ ...profile, phone: event.target.value })
                  }
                />
              </label>

              <label className="text-xs">
                Email
                <input
                  type="email"
                  className={field}
                  value={profile.email}
                  onChange={(event) =>
                    setProfile({ ...profile, email: event.target.value })
                  }
                />
              </label>

              <label className="text-xs sm:col-span-2">
                Store address
                <textarea
                  className={`${field} min-h-20`}
                  value={profile.address}
                  onChange={(event) =>
                    setProfile({ ...profile, address: event.target.value })
                  }
                />
              </label>

              <label className="text-xs sm:col-span-2">
                Logo URL
                <input
                  type="url"
                  className={field}
                  value={profile.logoUrl}
                  onChange={(event) =>
                    setProfile({ ...profile, logoUrl: event.target.value })
                  }
                />
              </label>
            </div>
          </section>

          <section className="border border-[#e7e2d9] bg-white p-5 sm:p-7">
            <h2 className="pj-display text-2xl">Announcement bar</h2>

            <label className="mt-4 flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={announcement.enabled}
                onChange={(event) =>
                  setAnnouncement({
                    ...announcement,
                    enabled: event.target.checked,
                  })
                }
              />
              Show announcement
            </label>

            <label className="mt-4 block text-xs">
              Message
              <input
                className={field}
                value={announcement.text}
                onChange={(event) =>
                  setAnnouncement({
                    ...announcement,
                    text: event.target.value,
                  })
                }
              />
            </label>
          </section>

          <section className="border border-[#e7e2d9] bg-white p-5 sm:p-7">
            <h2 className="pj-display text-2xl">Social links</h2>

            <p className="mt-2 text-xs text-[#777168]">
              Enter a JSON object, for example:{" "}
              <code>
                {'{ "instagram": "https://...", "facebook": "https://..." }'}
              </code>
            </p>

            <label className="mt-4 block text-xs">
              Links JSON
              <textarea
                className={`${field} min-h-28 font-mono`}
                value={socialText}
                onChange={(event) => setSocialText(event.target.value)}
              />
            </label>
          </section>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 bg-[#252622] px-5 py-4 text-[10px] tracking-[0.14em] text-white disabled:opacity-50"
          >
            <Save size={14} />
            {busy ? "SAVING..." : "SAVE SETTINGS"}
          </button>
        </form>
      )}
    </main>
  );
}