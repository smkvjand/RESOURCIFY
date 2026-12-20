import type { OrganisationRecord, ResourceRecord, TransferRecord } from "../../types/domain";

interface ImpactCloudViewProps {
  resources: ResourceRecord[];
  organisations: OrganisationRecord[];
  transfers: TransferRecord[];
}

export function ImpactCloudView({
  resources,
  organisations,
  transfers,
}: ImpactCloudViewProps) {
  const completed = transfers.filter((t) => t.status === "completed");
  const movedUnits = completed.reduce((s, t) => s + t.quantity, 0);
  const supportedOrgs = new Set(completed.map((t) => t.recipientOrganisationId)).size;
  const hasSample = resources.some((r) => r.isSample);

  const byCategory = resources.reduce<Record<string, number>>((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + r.quantity;
    return acc;
  }, {});
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const maxVal = Math.max(1, ...entries.map(([, v]) => v));

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-xl">
      <section className="space-y-1.5 px-1">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg">
          Platform impact.
        </h1>
        <p className="text-body-lg text-light-on-surface-variant">
          Calculated directly from database records.{" "}
          {hasSample && "Includes clearly labelled sample/demo listings until replaced by live handovers."}
        </p>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="rounded-xl bg-light-primary-container dark:bg-dark-primary-container p-6 space-y-1">
          <span className="text-label-md opacity-80">Units redistributed</span>
          <p className="font-headline text-headline-lg text-light-primary dark:text-dark-primary tabular-nums">
            {movedUnits}
          </p>
        </div>
        <div className="rounded-xl bg-accent-sky dark:bg-dark-surface-container-high p-6 space-y-1">
          <span className="text-label-md text-accent-sky-ink dark:text-dark-on-surface">Organisations supported</span>
          <p className="font-headline text-headline-lg text-accent-sky-ink dark:text-dark-on-surface tabular-nums">
            {supportedOrgs}
          </p>
        </div>
        <div className="rounded-xl bg-accent-lime dark:bg-dark-surface-container p-6 space-y-1">
          <span className="text-label-md text-accent-lime-ink dark:text-dark-on-surface">Completed transfers</span>
          <p className="font-headline text-headline-lg text-accent-lime-ink dark:text-dark-on-surface tabular-nums">
            {completed.length}
          </p>
        </div>
        <div className="rounded-xl bg-accent-lavender dark:bg-dark-surface-container-high p-6 space-y-1">
          <span className="text-label-md text-accent-lavender-ink dark:text-dark-on-surface">Active organisations</span>
          <p className="font-headline text-headline-lg text-accent-lavender-ink dark:text-dark-on-surface tabular-nums">
            {organisations.length}
          </p>
        </div>
      </section>

      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 lg:p-8 shadow-sm space-y-4">
        <h2 className="font-headline text-headline-md">Available units by category</h2>
        {entries.length === 0 ? (
          <p className="text-body-md text-light-on-surface-variant">No listings recorded yet.</p>
        ) : (
          <div className="space-y-4">
            {entries.map(([cat, qty]) => (
              <div key={cat} className="space-y-1.5">
                <div className="flex justify-between text-label-md">
                  <span>{cat}</span>
                  <span className="font-mono tabular-nums text-light-on-surface-variant">{qty} units</span>
                </div>
                <div className="w-full h-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container overflow-hidden">
                  <div
                    className="h-full rounded-full bg-light-primary dark:bg-dark-primary"
                    style={{ width: `${Math.max(8, Math.round((qty / maxVal) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
