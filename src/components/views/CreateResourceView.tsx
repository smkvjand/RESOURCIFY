import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { STITCH_IMAGES } from "../../data/seedData";
import {
  generateLocalDescriptionTemplate,
  INDIAN_CITIES,
  RESOURCE_CATEGORIES,
  RESOURCE_CONDITIONS,
  resourceSchema,
} from "../../lib/validation/schemas";
import type {
  OrganisationRecord,
  ResourceCategory,
  ResourceCondition,
  ResourceRecord,
} from "../../types/domain";
import { SmartImage } from "../SmartImage";

const SAMPLE_PHOTOS = [
  { label: "Books", url: STITCH_IMAGES.booksTextbooks },
  { label: "Laptops", url: STITCH_IMAGES.laptopsComputers },
  { label: "Chairs", url: STITCH_IMAGES.officeFurniture },
  { label: "Supplies", url: STITCH_IMAGES.schoolSupplies },
  { label: "Tables", url: STITCH_IMAGES.heroRedistribution },
];

interface CreateResourceViewProps {
  organisation: OrganisationRecord;
  onCreate: (payload: {
    title: string;
    description: string;
    category: ResourceCategory;
    quantity: number;
    condition: ResourceCondition;
    imageUrl: string;
    city: string;
    state: string;
    approxLocation: string;
    collectionRequirements: string;
    availableFrom: string;
    availableUntil: string;
  }) => Promise<ResourceRecord>;
}

export function CreateResourceView({
  organisation,
  onCreate,
}: CreateResourceViewProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ResourceCategory>("Education and Books");
  const [quantity, setQuantity] = useState(25);
  const [condition, setCondition] = useState<ResourceCondition>("Good");
  const [cityIdx, setCityIdx] = useState(
    Math.max(0, INDIAN_CITIES.findIndex((c) => c.city === organisation.city))
  );
  const [approxLocation, setApproxLocation] = useState("");
  const [availableFrom, setAvailableFrom] = useState(new Date().toISOString().slice(0, 10));
  const [availableUntil, setAvailableUntil] = useState("");
  const [collectionRequirements, setCollectionRequirements] = useState("");
  const [imageUrl, setImageUrl] = useState<string>(STITCH_IMAGES.booksTextbooks);
  const [description, setDescription] = useState("");
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [helperNote, setHelperNote] = useState<string | null>(null);

  const handleSuggestDescription = async () => {
    setError(null);
    setHelperNote(null);
    setGenerating(true);
    const loc = INDIAN_CITIES[cityIdx] || INDIAN_CITIES[0];
    try {
      const res = await fetch("/api/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: title || "Surplus resource",
          category,
          quantity,
          city: loc.city,
          condition,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { description?: string };
        if (data.description) {
          setDescription(data.description);
          setHelperNote("Drafted via Gemini · editable");
          return;
        }
      }
      throw new Error("fallback");
    } catch {
      const draft = generateLocalDescriptionTemplate({
        title,
        category,
        quantity,
        condition,
        city: loc.city,
      });
      setDescription(draft);
      setHelperNote("Drafted via local template · editable");
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const loc = INDIAN_CITIES[cityIdx] || INDIAN_CITIES[0];
    const parsed = resourceSchema.safeParse({
      title,
      category,
      description,
      quantity,
      condition,
      city: loc.city,
      state: loc.state,
      approxLocation,
      collectionRequirements,
      availableFrom,
      availableUntil,
      imageUrl,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check the listing fields.");
      return;
    }
    setSubmitting(true);
    try {
      await onCreate(parsed.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save listing.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-lg">
      <section className="space-y-1.5 px-1">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg">
          Share a resource.
        </h1>
        <p className="text-body-lg text-light-on-surface-variant">
          Publish surplus items to Firestore so verified institutions can discover and request them.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <section className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-5 shadow-sm space-y-4">
          <div className="rounded-lg overflow-hidden">
            <SmartImage src={imageUrl} alt={title || "Resource preview"} className="w-full h-64 object-cover" />
          </div>

          <div className="space-y-2">
            <span className="text-label-md text-light-on-surface-variant">Choose a sample photo</span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PHOTOS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setImageUrl(p.url)}
                  className={`px-3 py-1.5 rounded-full text-label-sm cursor-pointer ${
                    imageUrl === p.url
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface-container-low dark:bg-dark-surface-container-low"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="res-img-url" className="block text-label-md">Or paste image URL</label>
            <input
              id="res-img-url"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-2.5 text-body-md"
            />
          </div>

          <button
            type="button"
            onClick={handleSuggestDescription}
            disabled={generating}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-accent-lavender dark:bg-dark-surface-container-high text-accent-lavender-ink dark:text-dark-on-surface text-label-lg cursor-pointer"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{generating ? "Drafting..." : "Suggest Description"}</span>
          </button>
        </section>

        <section className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 lg:p-8 shadow-sm space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="cr-title" className="block text-label-lg">Resource name</label>
            <input
              id="cr-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 60 Science Lab Manuals"
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-label-lg">Category</span>
            <div className="flex flex-wrap gap-2">
              {RESOURCE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-label-sm cursor-pointer ${
                    category === cat
                      ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                      : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="cr-qty" className="block text-label-md">Quantity</label>
              <input
                id="cr-qty"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-2.5 font-mono tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cr-city" className="block text-label-md">City &amp; state</label>
              <select
                id="cr-city"
                value={cityIdx}
                onChange={(e) => setCityIdx(Number(e.target.value))}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-2.5 text-body-md"
              >
                {INDIAN_CITIES.map((c, idx) => (
                  <option key={c.city} value={idx}>{c.city}, {c.state}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cr-area" className="block text-label-md">Approx. pickup area</label>
              <input
                id="cr-area"
                placeholder="e.g. Banjara Hills"
                value={approxLocation}
                onChange={(e) => setApproxLocation(e.target.value)}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-2.5 text-body-md"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-label-lg">Condition</span>
            <div className="flex flex-wrap gap-2">
              {RESOURCE_CONDITIONS.map((cond) => (
                <button
                  key={cond}
                  type="button"
                  onClick={() => setCondition(cond)}
                  className={`px-4 py-1.5 rounded-full text-label-md cursor-pointer ${
                    condition === cond
                      ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                      : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant"
                  }`}
                >
                  {cond}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="cr-from" className="block text-label-md">Available from</label>
              <input
                id="cr-from"
                type="date"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-2.5 text-body-md"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cr-until" className="block text-label-md">Available until (optional)</label>
              <input
                id="cr-until"
                type="date"
                value={availableUntil}
                onChange={(e) => setAvailableUntil(e.target.value)}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-2.5 text-body-md"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="cr-desc" className="block text-label-lg">Description</label>
              {helperNote && <span className="text-label-sm text-accent-lavender-ink">{helperNote}</span>}
            </div>
            <textarea
              id="cr-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setHelperNote(null);
              }}
              className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cr-col" className="block text-label-md">Collection requirements (no exact street address)</label>
            <input
              id="cr-col"
              placeholder="e.g. Ground-floor loading bay; carry institutional ID"
              value={collectionRequirements}
              onChange={(e) => setCollectionRequirements(e.target.value)}
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-2.5 text-body-md"
            />
          </div>

          {error && (
            <p className="text-label-md text-light-error bg-light-error-container/60 px-4 py-2.5 rounded-md">
              {error}
            </p>
          )}

          <div className="pt-2 border-t border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-4">
            <p className="text-label-md text-light-on-surface-variant">
              Posting as {organisation.name} ({organisation.verificationStatus})
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Publishing..." : "Publish Resource"}
            </button>
          </div>
        </section>
      </form>
    </main>
  );
}
