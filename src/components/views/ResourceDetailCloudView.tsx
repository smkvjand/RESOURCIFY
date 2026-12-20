import { useState } from "react";
import { ArrowLeft, BadgeCheck, Bookmark, Flag } from "lucide-react";
import type { OrganisationRecord, ResourceRecord } from "../../types/domain";
import { requestResourceSchema } from "../../lib/validation/schemas";
import { SmartImage } from "../SmartImage";

interface ResourceDetailCloudViewProps {
  resource: ResourceRecord;
  similar: ResourceRecord[];
  isSaved: boolean;
  isSignedIn: boolean;
  currentOrg: OrganisationRecord | null;
  onBack: () => void;
  onSelectResource: (id: string) => void;
  onToggleSave: (resourceId: string) => void;
  onSubmitRequest: (resource: ResourceRecord, quantity: number, message: string) => Promise<void>;
  onReportListing: (resourceId: string, reason: string) => Promise<void>;
  onPromptAuth: () => void;
}

export function ResourceDetailCloudView({
  resource,
  similar,
  isSaved,
  isSignedIn,
  currentOrg,
  onBack,
  onSelectResource,
  onToggleSave,
  onSubmitRequest,
  onReportListing,
  onPromptAuth,
}: ResourceDetailCloudViewProps) {
  const [reqOpen, setReqOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [quantity, setQuantity] = useState(Math.min(resource.quantity, 20));
  const [message, setMessage] = useState("");
  const [reportReason, setReportReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const initials = resource.organisationName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = requestResourceSchema.safeParse({ quantity, message });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Check request details.");
      return;
    }
    if (parsed.data.quantity > resource.quantity) {
      setError(`Only ${resource.quantity} units are currently available.`);
      return;
    }
    setSubmitting(true);
    try {
      await onSubmitRequest(resource, parsed.data.quantity, parsed.data.message);
      setReqOpen(false);
      setMessage("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not submit request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reportReason.trim().length < 5) {
      setError("Please describe the issue (at least 5 characters).");
      return;
    }
    setSubmitting(true);
    try {
      await onReportListing(resource.id, reportReason.trim());
      setReportOpen(false);
      setReportReason("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-4 lg:pt-8 pb-40 lg:pb-32 space-y-gutter-xl">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm text-label-md cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Discover</span>
          </button>
          <span className="font-mono text-mono-md text-light-on-surface-variant">
            #{resource.id}{resource.isSample ? " · Sample" : ""}
          </span>
        </div>

        <section className="relative rounded-xl overflow-hidden shadow-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
          <SmartImage
            src={resource.imageUrl}
            alt={resource.title}
            className="w-full h-72 sm:h-96 lg:h-[460px] object-cover"
          />
          <div className="absolute top-4 left-4 flex items-center gap-2 flex-wrap">
            <span className="px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-md text-status-success dark:text-dark-primary text-label-md capitalize shadow-sm">
              {resource.status}
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-md text-label-md shadow-sm">
              {resource.category}
            </span>
          </div>
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => (isSignedIn ? onToggleSave(resource.id) : onPromptAuth())}
              aria-label={isSaved ? "Remove from saved" : "Save resource"}
              className={`w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center shadow-sm cursor-pointer ${
                isSaved
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90"
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} />
            </button>
            <button
              type="button"
              onClick={() => (isSignedIn ? setReportOpen(true) : onPromptAuth())}
              aria-label="Report listing"
              className="w-10 h-10 rounded-full bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-md flex items-center justify-center shadow-sm cursor-pointer"
            >
              <Flag className="w-4 h-4" />
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-balance">
                {resource.title}
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                {resource.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <div className="rounded-lg bg-light-primary-container dark:bg-dark-primary-container p-5 space-y-1">
                <span className="text-label-md opacity-80">Quantity available</span>
                <p className="font-headline text-headline-md text-light-primary dark:text-dark-primary tabular-nums">
                  {resource.quantity} units
                </p>
              </div>
              <div className="rounded-lg bg-accent-sky dark:bg-dark-surface-container-high p-5 space-y-1">
                <span className="text-label-md text-accent-sky-ink dark:text-dark-on-surface">Condition</span>
                <p className="font-headline text-headline-md text-accent-sky-ink dark:text-dark-on-surface">
                  {resource.condition}
                </p>
              </div>
              <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-5 shadow-sm space-y-1">
                <span className="text-label-md text-light-on-surface-variant">Approximate area</span>
                <p className="font-headline text-title-lg">
                  {resource.approxLocation || resource.city}, {resource.city}
                </p>
                <p className="text-label-sm text-light-on-surface-variant">
                  Exact address shared after approval
                </p>
              </div>
              <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-5 shadow-sm space-y-1">
                <span className="text-label-md text-light-on-surface-variant">Availability</span>
                <p className="font-headline text-title-lg">From {resource.availableFrom}</p>
                <p className="text-label-sm text-light-on-surface-variant">
                  {resource.availableUntil ? `Until ${resource.availableUntil}` : "Open window"}
                </p>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-11 h-11 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center font-headline text-title-md shrink-0">
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-headline text-title-lg truncate">
                      {resource.organisationName}
                    </h2>
                    <p className="text-label-md text-light-on-surface-variant">
                      {resource.city}, {resource.state}
                    </p>
                  </div>
                </div>
                {resource.organisationVerified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-primary-container text-light-primary text-label-sm shrink-0">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                )}
              </div>
              <div className="pt-3 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50 space-y-2">
                <h3 className="text-label-lg">Collection requirements</h3>
                <p className="text-body-md text-light-on-surface-variant">
                  {resource.collectionRequirements || "Coordinate collection window after request approval."}
                </p>
              </div>
            </div>
          </aside>
        </section>

        {similar.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-headline text-headline-md">Similar resources</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
              {similar.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectResource(item.id)}
                  className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl overflow-hidden shadow-sm cursor-pointer"
                >
                  <SmartImage src={item.imageUrl} alt={item.title} className="w-full h-44 object-cover" />
                  <div className="p-5 space-y-1">
                    <h3 className="font-headline text-title-md">{item.title}</h3>
                    <p className="text-label-md text-light-on-surface-variant">
                      {item.organisationName} · {item.city}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Floating Bottom Action Bar */}
      <div className="fixed bottom-20 lg:bottom-6 inset-x-4 z-30 pointer-events-none">
        <div className="max-w-3xl mx-auto pointer-events-auto bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-xl border border-soft-white/70 dark:border-dark-outline-variant/60 shadow-xl rounded-full px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="hidden sm:block pl-2 min-w-0">
            <p className="font-headline text-title-md truncate">{resource.title}</p>
            <p className="text-label-md text-light-on-surface-variant tabular-nums">
              {resource.quantity} units · {resource.city}
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => (isSignedIn ? onToggleSave(resource.id) : onPromptAuth())}
              className="px-4 py-2.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-label-lg whitespace-nowrap cursor-pointer"
            >
              {isSaved ? "Saved" : "Save"}
            </button>
            <button
              type="button"
              disabled={resource.status !== "available" || (currentOrg?.id === resource.organisationId)}
              onClick={() => (isSignedIn ? setReqOpen(true) : onPromptAuth())}
              className="px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg whitespace-nowrap disabled:opacity-50 cursor-pointer"
            >
              Request This Resource
            </button>
          </div>
        </div>
      </div>

      {/* Request Modal */}
      {reqOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-graphite/45 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleRequestSubmit} className="w-full max-w-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-xl space-y-4">
            <h2 className="font-headline text-headline-md">Request {resource.title}</h2>
            <div className="space-y-1.5">
              <label htmlFor="rq-qty" className="block text-label-lg">Quantity needed (max {resource.quantity})</label>
              <input
                id="rq-qty"
                type="number"
                min={1}
                max={resource.quantity}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 font-mono tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="rq-msg" className="block text-label-lg">Message &amp; intended use</label>
              <textarea
                id="rq-msg"
                rows={4}
                required
                placeholder="Share how your organisation will use these items and your pickup window."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
              />
            </div>
            {error && <p className="text-label-md text-light-error">{error}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReqOpen(false)} className="px-5 py-2.5 rounded-full bg-light-surface-container-low text-label-lg cursor-pointer">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-label-lg cursor-pointer">
                {submitting ? "Sending..." : "Send Request"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-graphite/45 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleReportSubmit} className="w-full max-w-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-xl space-y-4">
            <h2 className="font-headline text-title-lg">Report listing</h2>
            <textarea
              rows={3}
              required
              placeholder="Describe the issue with this listing..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
            />
            {error && <p className="text-label-md text-light-error">{error}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReportOpen(false)} className="px-4 py-2 rounded-full bg-light-surface-container-low text-label-md cursor-pointer">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="px-4 py-2 rounded-full bg-light-error text-light-on-error text-label-md cursor-pointer">
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
