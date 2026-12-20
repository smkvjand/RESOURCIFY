import { useState } from "react";
import { INDIAN_CITIES, RESOURCE_CATEGORIES, resourceNeedSchema } from "../../lib/validation/schemas";
import type { OrganisationRecord, ResourceCategory, ResourceNeedRecord } from "../../types/domain";

interface CreateRequestViewProps {
  organisation: OrganisationRecord;
  needs: ResourceNeedRecord[];
  onCreateNeed: (input: {
    title: string;
    category: ResourceCategory;
    quantity: number;
    city: string;
    state: string;
    requiredBy: string;
    description: string;
  }) => Promise<void>;
}

export function CreateRequestView({
  organisation,
  needs,
  onCreateNeed,
}: CreateRequestViewProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ResourceCategory>("Education and Books");
  const [quantity, setQuantity] = useState(30);
  const [cityIdx, setCityIdx] = useState(
    Math.max(0, INDIAN_CITIES.findIndex((c) => c.city === organisation.city))
  );
  const [requiredBy, setRequiredBy] = useState("2027-01-31");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const loc = INDIAN_CITIES[cityIdx] || INDIAN_CITIES[0];
    const parsed = resourceNeedSchema.safeParse({
      title,
      category,
      quantity,
      city: loc.city,
      state: loc.state,
      requiredBy,
      description,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Check fields.");
      return;
    }
    setSubmitting(true);
    try {
      await onCreateNeed(parsed.data);
      setTitle("");
      setDescription("");
      setQuantity(30);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not post need.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-xl">
      <section className="space-y-1.5 px-1">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg">
          Request resources.
        </h1>
        <p className="text-body-lg text-light-on-surface-variant">
          Post what your organisation needs so the matching engine can pair you with surplus listings.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 lg:p-8 shadow-sm space-y-4"
        >
          <div className="space-y-1.5">
            <label htmlFor="nd-title" className="block text-label-lg">Resource required</label>
            <input
              id="nd-title"
              required
              placeholder="e.g. Mathematics textbooks for Grade 10"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              aria-label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ResourceCategory)}
              className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
            >
              {RESOURCE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input
              aria-label="Quantity required"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 font-mono tabular-nums"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              aria-label="City and state"
              value={cityIdx}
              onChange={(e) => setCityIdx(Number(e.target.value))}
              className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
            >
              {INDIAN_CITIES.map((c, idx) => <option key={c.city} value={idx}>{c.city}, {c.state}</option>)}
            </select>
            <input
              aria-label="Required by date"
              type="date"
              value={requiredBy}
              onChange={(e) => setRequiredBy(e.target.value)}
              className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
            />
          </div>
          <textarea
            rows={4}
            required
            placeholder="Reason for requirement and any additional details..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
          />
          {error && <p className="text-label-md text-light-error">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg cursor-pointer"
          >
            {submitting ? "Posting..." : "Post Resource Need"}
          </button>
        </form>

        <section className="lg:col-span-6 space-y-3">
          <h2 className="font-headline text-headline-md">Active community needs</h2>
          {needs.map((n) => (
            <article
              key={n.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-5 shadow-sm space-y-1.5"
            >
              <p className="text-label-sm text-light-on-surface-variant">
                {n.category} · {n.city}, {n.state}{n.isSample ? " · Sample" : ""}
              </p>
              <h3 className="font-headline text-title-lg">{n.title}</h3>
              <p className="text-body-md text-light-on-surface-variant">{n.description}</p>
              <p className="text-label-md text-light-on-surface-variant tabular-nums">
                {n.organisationName} · {n.quantity} units needed by {n.requiredBy}
              </p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
