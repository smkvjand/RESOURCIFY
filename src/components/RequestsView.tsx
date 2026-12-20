import { useState } from "react";
import { CATEGORIES, CITIES } from "../data/seedData";
import type { OrgProfile, ResourceCategory, ResourceRequest } from "../types";

interface RequestsViewProps {
  requests: ResourceRequest[];
  profile: OrgProfile;
  onAddRequest: (req: ResourceRequest) => void;
  onSelectResource: (id: string) => void;
}

export function RequestsView({
  requests,
  profile,
  onAddRequest,
  onSelectResource,
}: RequestsViewProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ResourceCategory>("Education & Books");
  const [quantityNeeded, setQuantityNeeded] = useState(40);
  const [city, setCity] = useState(profile.city);
  const [urgency, setUrgency] = useState<ResourceRequest["urgency"]>("This Month");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Describe the resource your organisation needs.");
      return;
    }
    const idNum = Math.floor(210 + Math.random() * 700);
    onAddRequest({
      id: `REQ-${idNum}`,
      title: title.trim(),
      category,
      quantityNeeded: Math.max(1, Math.round(quantityNeeded)),
      city,
      urgency,
      requestedBy: profile.fullName,
      notes:
        notes.trim() ||
        "Institutional request submitted via RESOURCIFY for redistribution matching.",
      status: "Open",
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setTitle("");
    setNotes("");
    setQuantityNeeded(40);
    setError(null);
  };

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-xl">
      <section className="space-y-1.5 px-1">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          Resource requests.
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Track open institutional needs and post what your classrooms or hubs require next.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <section className="lg:col-span-7 space-y-4">
          {requests.map((req) => (
            <article
              key={req.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {req.id} · {req.category}
                  </p>
                  <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {req.title}
                  </h2>
                </div>
                <span
                  className={`px-3 py-1 rounded-full font-body text-label-sm ${
                    req.status === "Matched"
                      ? "bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
                      : req.status === "Fulfilled"
                      ? "bg-accent-lime dark:bg-dark-surface-container-high text-accent-lime-ink dark:text-dark-primary"
                      : "bg-status-pending-bg dark:bg-dark-surface-container text-status-pending dark:text-accent-yellow"
                  }`}
                >
                  {req.status}
                </span>
              </div>

              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {req.notes}
              </p>

              <div className="pt-3 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-wrap items-center justify-between gap-3 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="tabular-nums">
                  {req.requestedBy} · {req.city} · {req.quantityNeeded} units ·{" "}
                  {req.urgency}
                </span>
                {req.linkedResourceId && (
                  <button
                    type="button"
                    onClick={() => onSelectResource(req.linkedResourceId!)}
                    className="text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                  >
                    View matched listing
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>

        <aside className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-5"
          >
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Post a new need
            </h2>

            <div className="space-y-2">
              <label
                htmlFor="req-title"
                className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                What do you need?
              </label>
              <input
                id="req-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 40 Hindi storybooks for Grade 4"
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="req-cat"
                className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Category
              </label>
              <select
                id="req-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ResourceCategory)}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label
                  htmlFor="req-qty"
                  className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Quantity
                </label>
                <input
                  id="req-qty"
                  type="number"
                  min={1}
                  value={quantityNeeded}
                  onChange={(e) => setQuantityNeeded(Number(e.target.value))}
                  className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="req-city"
                  className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  City
                </label>
                <select
                  id="req-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Urgency
              </span>
              <div className="flex flex-wrap gap-2">
                {(["Immediate", "This Month", "Flexible"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUrgency(u)}
                    className={`px-4 py-1.5 rounded-full font-body text-label-md cursor-pointer transition-colors ${
                      urgency === u
                        ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                        : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="req-notes"
                className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Notes
              </label>
              <textarea
                id="req-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share pickup availability or classroom context..."
                className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>

            {error && (
              <p className="text-label-md text-light-error dark:text-dark-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-95 active:scale-95 transition-all cursor-pointer"
            >
              Submit Request
            </button>
          </form>
        </aside>
      </div>
    </main>
  );
}
