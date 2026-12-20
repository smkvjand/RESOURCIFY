import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import { CITIES } from "../data/seedData";
import type { OrgMessage, OrgProfile } from "../types";

interface ProfileViewProps {
  profile: OrgProfile;
  messages: OrgMessage[];
  isDark: boolean;
  onToggleTheme: () => void;
  onSaveProfile: (updated: OrgProfile) => void;
}

export function ProfileView({
  profile,
  messages,
  isDark,
  onToggleTheme,
  onSaveProfile,
}: ProfileViewProps) {
  const [form, setForm] = useState<OrgProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = form.fullName.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "GF";
    onSaveProfile({
      ...form,
      shortName: form.shortName.trim() || parts[0] || "Greenfield",
      initials,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-xl">
      <section className="space-y-1.5 px-1">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          Organisation profile.
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Manage your verified pickup details, appearance preference, and sent messages.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 lg:p-8 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50">
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center font-headline text-title-lg">
                {profile.initials}
              </span>
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {profile.fullName}
                </h2>
                <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {profile.orgType} · {profile.city}
                </p>
              </div>
            </div>
            {profile.verified && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary font-body text-label-sm">
                <BadgeCheck className="w-3.5 h-3.5" strokeWidth={1.85} />
                Verified
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="prof-name"
                className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Organisation name
              </label>
              <input
                id="prof-name"
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>
            <div className="space-y-2">
              <label
                htmlFor="prof-short"
                className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Display badge name
              </label>
              <input
                id="prof-short"
                type="text"
                value={form.shortName}
                onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="prof-city"
                className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Primary city
              </label>
              <select
                id="prof-city"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="prof-phone"
                className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Contact phone
              </label>
              <input
                id="prof-phone"
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="prof-email"
              className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Coordinator email
            </label>
            <input
              id="prof-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="prof-address"
              className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Pickup address
            </label>
            <input
              id="prof-address"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
            <span className="font-body text-label-md text-status-success dark:text-dark-primary">
              {savedNotice ? "Profile saved." : ""}
            </span>
            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-95 active:scale-95 transition-all cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>

        <aside className="lg:col-span-5 space-y-gutter-md">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm flex items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Appearance
              </h2>
              <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Currently using {isDark ? "dark" : "light"} mode
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="px-4 py-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-md hover:bg-light-surface-container cursor-pointer"
            >
              Switch to {isDark ? "Light" : "Dark"}
            </button>
          </div>

          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-3">
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Recent messages
            </h2>
            {messages.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Messages sent to partner organisations from resource listings will appear here.
              </p>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 space-y-1"
                  >
                    <p className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                      To {msg.orgName} · {msg.subject}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {msg.body}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
