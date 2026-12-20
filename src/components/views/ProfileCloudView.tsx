import { useState } from "react";
import { BadgeCheck, LogOut } from "lucide-react";
import { INDIAN_CITIES, ORG_TYPES, USER_ROLES } from "../../lib/validation/schemas";
import type {
  OrganisationRecord,
  ResourceRecord,
  UserPrivateRecord,
  UserProfileRecord,
  UserRole,
} from "../../types/domain";

interface ProfileCloudViewProps {
  profile: UserProfileRecord;
  privateInfo: UserPrivateRecord | null;
  organisation: OrganisationRecord;
  savedResources: ResourceRecord[];
  onSaveOrg: (updates: {
    name: string;
    type: OrganisationRecord["type"];
    city: string;
    state: string;
    description: string;
  }) => Promise<void>;
  onSavePrefs: (phone: string, emailNotifications: boolean, role: UserRole) => Promise<void>;
  onSelectResource: (id: string) => void;
  onSignOut: () => void;
}

export function ProfileCloudView({
  profile,
  privateInfo,
  organisation,
  savedResources,
  onSaveOrg,
  onSavePrefs,
  onSelectResource,
  onSignOut,
}: ProfileCloudViewProps) {
  const [name, setName] = useState(organisation.name);
  const [type, setType] = useState(organisation.type);
  const [cityIdx, setCityIdx] = useState(
    Math.max(0, INDIAN_CITIES.findIndex((c) => c.city === organisation.city))
  );
  const [description, setDescription] = useState(organisation.description);
  const [phone, setPhone] = useState(privateInfo?.phone || "");
  const [emailNotifications, setEmailNotifications] = useState(
    privateInfo?.emailNotifications ?? true
  );
  const [role, setRole] = useState<UserRole>(profile.role);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const loc = INDIAN_CITIES[cityIdx] || INDIAN_CITIES[0];
    try {
      await Promise.all([
        onSaveOrg({ name, type, city: loc.city, state: loc.state, description }),
        onSavePrefs(phone, emailNotifications, role),
      ]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-xl">
      <section className="flex flex-wrap items-end justify-between gap-4 px-1">
        <div className="space-y-1.5">
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg">
            Profile &amp; settings.
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            {profile.name} · {privateInfo?.email || "Authenticated account"}
          </p>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-label-md cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 lg:p-8 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant/50">
            <h2 className="font-headline text-title-lg">Organisation details</h2>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-primary-container text-light-primary text-label-sm capitalize">
              {organisation.verificationStatus === "verified" && <BadgeCheck className="w-3.5 h-3.5" />}
              {organisation.verificationStatus}
            </span>
          </div>

          <input
            aria-label="Organisation name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              aria-label="Organisation type"
              value={type}
              onChange={(e) => setType(e.target.value as OrganisationRecord["type"])}
              className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
            >
              {ORG_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select
              aria-label="City"
              value={cityIdx}
              onChange={(e) => setCityIdx(Number(e.target.value))}
              className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
            >
              {INDIAN_CITIES.map((c, idx) => <option key={c.city} value={idx}>{c.city}, {c.state}</option>)}
            </select>
          </div>

          <textarea
            rows={3}
            aria-label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
          />

          <div className="space-y-2">
            <span className="block text-label-md">Role preference</span>
            <div className="flex flex-wrap gap-2">
              {USER_ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`px-4 py-1.5 rounded-full text-label-sm capitalize cursor-pointer ${
                    role === r
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface-container-low dark:bg-dark-surface-container-low"
                  }`}
                >
                  {r === "both" ? "Provider & Seeker" : r}
                </button>
              ))}
            </div>
          </div>

          <input
            aria-label="Private contact phone"
            placeholder="Private phone number (only visible to you and admins)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md"
          />

          <label className="flex items-center gap-2.5 text-body-md cursor-pointer">
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => setEmailNotifications(e.target.checked)}
              className="rounded border-light-outline text-light-primary"
            />
            <span>Save email notification preference (no automated emails sent yet)</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg cursor-pointer"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        <aside className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-3">
          <h2 className="font-headline text-title-lg">Saved resources ({savedResources.length})</h2>
          {savedResources.length === 0 ? (
            <p className="text-body-md text-light-on-surface-variant">
              Bookmark any listing in Discover or Resource Details to keep it here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {savedResources.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectResource(item.id)}
                  className="w-full text-left rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-4 cursor-pointer"
                >
                  <p className="font-headline text-title-md">{item.title}</p>
                  <p className="text-label-sm text-light-on-surface-variant">
                    {item.organisationName} · {item.city}
                  </p>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
