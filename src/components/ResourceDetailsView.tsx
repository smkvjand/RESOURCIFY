import { useEffect, useState } from "react";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import type { ResourceItem } from "../types";
import { SmartImage } from "./SmartImage";

interface ResourceDetailsViewProps {
  resource: ResourceItem;
  similarResources: ResourceItem[];
  onBackToDiscover: () => void;
  onSelectResource: (id: string) => void;
  onOpenContact: (resource: ResourceItem) => void;
  onOpenRequest: (resource: ResourceItem) => void;
}

export function ResourceDetailsView({
  resource,
  similarResources,
  onBackToDiscover,
  onSelectResource,
  onOpenContact,
  onOpenRequest,
}: ResourceDetailsViewProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [resource.id]);

  const activePhoto = resource.images[selectedIndex] || resource.images[0] || "";

  return (
    <>
      <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-4 lg:pt-8 pb-40 lg:pb-32 space-y-gutter-xl">
        {/* Contextual Back Link (Desktop) */}
        <div className="hidden lg:flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToDiscover}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-body text-label-md transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            <span>Back to Discover</span>
          </button>
          <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Listing #{resource.id}
          </span>
        </div>

        {/* Edge-to-Edge Immersive Photography + Gallery */}
        <section className="space-y-3" aria-label="Resource gallery">
          <div className="relative rounded-xl overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm">
            <SmartImage
              src={activePhoto}
              alt={resource.title}
              className="w-full h-72 sm:h-96 lg:h-[460px] object-cover"
              fallbackLabel={resource.title}
            />
            <div className="absolute top-4 left-4 flex items-center gap-2 flex-wrap">
              <span
                className={`px-3.5 py-1.5 rounded-full backdrop-blur-md font-body text-label-md shadow-sm ${
                  resource.status === "Available"
                    ? "bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-lowest/85 text-status-success dark:text-dark-primary"
                    : "bg-status-pending-bg/90 dark:bg-dark-surface-container-high/90 text-status-pending dark:text-accent-yellow"
                }`}
              >
                {resource.status}
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-lowest/85 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface font-body text-label-md shadow-sm">
                {resource.category}
              </span>
            </div>
          </div>

          {resource.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
              {resource.images.map((src, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={`${resource.id}-thumb-${idx}`}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-label={`View photo ${idx + 1} of ${resource.images.length}`}
                    className={`rounded-md overflow-hidden shrink-0 transition-all cursor-pointer ${
                      isSelected
                        ? "ring-2 ring-light-primary dark:ring-dark-primary opacity-100"
                        : "opacity-75 hover:opacity-100"
                    }`}
                  >
                    <SmartImage
                      src={src}
                      alt={`${resource.title} view ${idx + 1}`}
                      className="w-24 h-16 object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Editorial Title + 4 Attribute Widgets + Org Profile */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                {resource.title}
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
                {resource.description}
              </p>
            </div>

            {/* 4 Attribute Widgets */}
            <div className="grid grid-cols-2 gap-gutter-md">
              <div className="rounded-lg bg-light-primary-container dark:bg-dark-primary-container p-5 space-y-1">
                <span className="font-body text-label-md text-light-on-primary-container/80 dark:text-dark-on-primary-container/80">
                  Quantity available
                </span>
                <p className="font-headline text-headline-md text-light-primary dark:text-dark-primary tabular-nums">
                  {resource.quantity} {resource.unitLabel}
                </p>
              </div>
              <div className="rounded-lg bg-accent-sky dark:bg-dark-surface-container-high p-5 space-y-1">
                <span className="font-body text-label-md text-accent-sky-ink dark:text-dark-on-surface">
                  Condition
                </span>
                <p className="font-headline text-headline-md text-accent-sky-ink dark:text-dark-on-surface">
                  {resource.condition}
                </p>
              </div>
              <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-5 shadow-sm space-y-1">
                <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Pickup area
                </span>
                <p className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {resource.pickupArea}
                </p>
                <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {resource.pickupNote}
                </p>
              </div>
              <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-5 shadow-sm space-y-1">
                <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Availability
                </span>
                <p className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {resource.availabilityLabel}
                </p>
                <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {resource.availabilityHours}
                </p>
              </div>
            </div>
          </div>

          {/* Providing Organisation & Collection Requirements */}
          <aside className="lg:col-span-5 space-y-gutter-md">
            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-11 h-11 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center font-headline text-title-md shrink-0">
                    {resource.orgInitials}
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface truncate">
                      {resource.orgName}
                    </h2>
                    <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {resource.orgCity} · {resource.orgHandovers} completed handovers
                    </p>
                  </div>
                </div>
                {resource.orgVerified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary font-body text-label-sm shrink-0">
                    <BadgeCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} />
                    Verified
                  </span>
                )}
              </div>

              <div className="pt-3 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50 space-y-2">
                <h3 className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  Collection requirements
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {resource.collectionRequirements}
                </p>
              </div>
            </div>
          </aside>
        </section>

        {/* Similar Resources */}
        <section className="space-y-4 pt-4">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Similar resources nearby
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {similarResources.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectResource(item.id)}
                className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl overflow-hidden shadow-sm flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer"
              >
                <SmartImage
                  src={item.images[0]}
                  alt={item.title}
                  className="w-full h-44 object-cover"
                  fallbackLabel={item.title}
                />
                <div className="p-5 space-y-1 w-full">
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {item.title}
                  </h3>
                  <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.orgName} · {item.city}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Floating Liquid Glass Action Bar */}
      <div className="fixed bottom-20 lg:bottom-6 inset-x-4 z-30 pointer-events-none">
        <div className="max-w-3xl mx-auto pointer-events-auto bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-lowest/85 backdrop-blur-xl border border-soft-white/70 dark:border-dark-outline-variant/60 shadow-xl rounded-full px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="hidden sm:block pl-2 min-w-0">
            <p className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
              {resource.title}
            </p>
            <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {resource.quantity} {resource.unitLabel} · {resource.city}
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => onOpenContact(resource)}
              className="px-4 py-2.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-95 transition-all whitespace-nowrap cursor-pointer"
            >
              Contact Organisation
            </button>
            <button
              type="button"
              onClick={() => onOpenRequest(resource)}
              className="px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-95 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
            >
              Request This Resource
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
