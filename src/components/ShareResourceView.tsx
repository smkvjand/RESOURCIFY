import { useRef, useState } from "react";
import { Loader2, Sparkles, Upload, X } from "lucide-react";
import {
  CATEGORIES,
  CITIES,
  CONDITIONS,
  STITCH_IMAGES,
} from "../data/seedData";
import type {
  OrgProfile,
  ResourceCategory,
  ResourceCondition,
  ResourceItem,
} from "../types";
import { SmartImage } from "./SmartImage";

interface ShareResourceViewProps {
  profile: OrgProfile;
  onPublish: (resource: ResourceItem) => void;
}

export function ShareResourceView({
  profile,
  onPublish,
}: ShareResourceViewProps) {
  const [name, setName] = useState("30 Ergonomic Study Chairs");
  const [category, setCategory] = useState<ResourceCategory>("Furniture");
  const [quantity, setQuantity] = useState<number>(30);
  const [city, setCity] = useState<string>("Mumbai");
  const [availableFrom, setAvailableFrom] = useState<string>("2026-12-22");
  const [condition, setCondition] = useState<ResourceCondition>("Good");
  const [description, setDescription] = useState(
    "Thirty breathable mesh-back study chairs with adjustable height and intact casters, used for a three-month design workshop. Ideal for a school library or community study room."
  );
  const [aiSuggested, setAiSuggested] = useState(true);
  const [photos, setPhotos] = useState<string[]>([
    STITCH_IMAGES.officeFurniture,
    STITCH_IMAGES.heroRedistribution,
    STITCH_IMAGES.schoolSupplies,
  ]);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const readFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      if (file.size > 10 * 1024 * 1024) {
        setFormError("Each photo must be 10 MB or smaller.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === "string" ? reader.result : "";
        if (!result) return;
        setPhotos((prev) => {
          const next = [result, ...prev.filter((p) => p !== result)].slice(0, 6);
          return next;
        });
        setActivePhotoIndex(0);
        setFormError(null);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    readFiles(e.dataTransfer.files);
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((_, i) => i !== index);
      setActivePhotoIndex((cur) => Math.min(cur, next.length - 1));
      return next;
    });
  };

  const handleGenerateDescription = async () => {
    setAiError(null);
    setIsGenerating(true);
    try {
      const currentPhoto = photos[activePhotoIndex] || "";
      const imageDataUrl = currentPhoto.startsWith("data:image/")
        ? currentPhoto
        : undefined;

      const response = await fetch("/api/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          quantity,
          city,
          condition,
          imageDataUrl,
        }),
      });

      const data = (await response.json()) as {
        description?: string;
        error?: string;
      };

      if (!response.ok || !data.description) {
        throw new Error(
          data.error || "Unable to generate a description right now."
        );
      }

      setDescription(data.description);
      setAiSuggested(true);
    } catch (err: unknown) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Unable to generate a description right now."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedDesc = description.trim();
    if (!trimmedName) {
      setFormError("Please enter a resource name.");
      return;
    }
    if (!trimmedDesc) {
      setFormError("Please add a brief description of the resource.");
      return;
    }
    if (!quantity || quantity < 1) {
      setFormError("Quantity must be at least 1.");
      return;
    }

    const randomCode = Math.floor(4900 + Math.random() * 900);
    const formattedDate = new Date(availableFrom + "T00:00:00").toLocaleDateString(
      "en-IN",
      { month: "short", day: "numeric" }
    );

    const newResource: ResourceItem = {
      id: `RES-${randomCode}`,
      title: trimmedName,
      description: trimmedDesc,
      category,
      quantity: Math.round(quantity),
      unitLabel: category === "Education & Books" ? "units" : "units",
      condition,
      city,
      pickupArea: `${city} Hub`,
      pickupNote: "Exact address shared on approval",
      availabilityLabel: `From ${formattedDate}`,
      availabilityHours: "Mon–Sat · 9 AM to 5 PM",
      availableFrom,
      status: "Available",
      orgName: profile.fullName,
      orgInitials: profile.initials,
      orgCity: city,
      orgHandovers: profile.completedHandovers,
      orgVerified: profile.verified,
      orgRole: profile.orgType,
      collectionRequirements:
        "Coordinate pickup window after match approval. Bring an institutional ID and suitable transport vehicle.",
      images: photos.length > 0 ? photos : [STITCH_IMAGES.officeFurniture],
      createdAt: new Date().toISOString().slice(0, 10),
      aiSuggested,
    };

    onPublish(newResource);
  };

  const activePhoto = photos[activePhotoIndex] || photos[0] || "";

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-lg">
      {/* Editorial Header */}
      <section className="space-y-1.5 px-1">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          Share a resource.
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
          Upload a photo and let AI draft the listing details in seconds.
        </p>
      </section>

      {/* 2-Column Editorial Workflow */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
      >
        {/* Left: Large Drag & Drop Photo Upload + AI Assistant */}
        <section className="lg:col-span-5 space-y-gutter-md">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-5 shadow-sm space-y-4">
            <div className="relative rounded-lg overflow-hidden">
              <SmartImage
                src={activePhoto}
                alt={name || "Uploaded resource photo"}
                className="w-full h-64 object-cover"
                fallbackLabel="Resource preview"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-lowest/85 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface font-body text-label-sm">
                Photo {activePhotoIndex + 1} of {photos.length}
              </span>
            </div>

            {photos.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {photos.map((photo, idx) => (
                  <div key={`share-thumb-${idx}`} className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`block rounded-md overflow-hidden cursor-pointer ${
                        idx === activePhotoIndex
                          ? "ring-2 ring-light-primary dark:ring-dark-primary opacity-100"
                          : "opacity-70 hover:opacity-100"
                      }`}
                    >
                      <SmartImage
                        src={photo}
                        alt={`Thumbnail ${idx + 1}`}
                        className="w-16 h-12 object-cover"
                      />
                    </button>
                    {photos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        aria-label={`Remove photo ${idx + 1}`}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-graphite text-soft-white flex items-center justify-center shadow-sm hover:opacity-90 cursor-pointer"
                      >
                        <X className="w-3 h-3" strokeWidth={2.2} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-5 text-center cursor-pointer transition-colors ${
                isDragging
                  ? "border-light-primary bg-light-primary-container/50 dark:border-dark-primary dark:bg-dark-primary-container/40"
                  : "border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              }`}
            >
              <span className="w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm text-light-primary dark:text-dark-primary flex items-center justify-center">
                <Upload className="w-5 h-5" strokeWidth={1.85} />
              </span>
              <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Drop more photos or browse
              </span>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                JPG or PNG up to 10 MB
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => readFiles(e.target.files)}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={handleGenerateDescription}
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-accent-lavender dark:bg-dark-surface-container-high text-accent-lavender-ink dark:text-dark-on-surface font-body text-label-lg hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 shrink-0" strokeWidth={1.85} />
              )}
              <span>
                {isGenerating
                  ? "Drafting description..."
                  : "Generate Description with AI"}
              </span>
            </button>

            {aiError && (
              <p
                role="alert"
                className="text-label-md text-light-error dark:text-dark-error bg-light-error-container/60 dark:bg-dark-error-container/40 px-4 py-2.5 rounded-md"
              >
                {aiError}
              </p>
            )}
          </div>
        </section>

        {/* Right: Clean Rounded Inputs & Selectors */}
        <section className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 lg:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="res-name"
              className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Resource name
            </label>
            <input
              id="res-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. 30 Ergonomic Study Chairs"
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          <div className="space-y-2">
            <span className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Category
            </span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const selected = cat === category;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-full font-body text-label-md transition-colors cursor-pointer ${
                      selected
                        ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                        : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="res-qty"
                className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Quantity
              </label>
              <input
                id="res-qty"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>
            <div className="space-y-2">
              <label
                htmlFor="res-city"
                className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Pickup city
              </label>
              <select
                id="res-city"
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
            <div className="space-y-2">
              <label
                htmlFor="res-date"
                className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Available from
              </label>
              <input
                id="res-date"
                type="date"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Condition
            </span>
            <div className="flex flex-wrap gap-2">
              {CONDITIONS.map((cond) => {
                const selected = cond === condition;
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setCondition(cond)}
                    className={`px-4 py-2 rounded-full font-body text-label-md transition-colors cursor-pointer ${
                      selected
                        ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                        : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                    }`}
                  >
                    {cond}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="res-desc"
                className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Description
              </label>
              {aiSuggested && (
                <span className="font-body text-label-sm text-accent-lavender-ink dark:text-dark-primary">
                  AI suggested · editable
                </span>
              )}
            </div>
            <textarea
              id="res-desc"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setAiSuggested(false);
              }}
              className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          {formError && (
            <p
              role="alert"
              className="text-label-md text-light-error dark:text-dark-error bg-light-error-container/60 dark:bg-dark-error-container/40 px-4 py-2.5 rounded-md"
            >
              {formError}
            </p>
          )}

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
            <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Posting as {profile.fullName} · {profile.orgType}
            </p>
            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-95 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
            >
              Publish Resource
            </button>
          </div>
        </section>
      </form>
    </main>
  );
}
