import type { TransferItem } from "../types";

interface TransfersViewProps {
  transfers: TransferItem[];
  onAdvanceStatus: (transferId: string) => void;
  onSelectResource: (id: string) => void;
}

const NEXT_LABEL: Record<TransferItem["status"], string | null> = {
  Scheduled: "Mark Ready for Pickup",
  "Ready for Pickup": "Mark In Transit",
  "In Transit": "Confirm Completed",
  Completed: null,
};

export function TransfersView({
  transfers,
  onAdvanceStatus,
  onSelectResource,
}: TransfersViewProps) {
  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-lg">
      <section className="space-y-1.5 px-1">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          Transfers &amp; handovers.
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Coordinate pickup windows, handover codes, and confirmed institutional deliveries.
        </p>
      </section>

      <section className="space-y-4">
        {transfers.map((trf) => {
          const nextLabel = NEXT_LABEL[trf.status];
          return (
            <article
              key={trf.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {trf.id} · Code {trf.handoverCode}
                  </span>
                  <span
                    className={`px-3 py-0.5 rounded-full font-body text-label-sm ${
                      trf.status === "Completed"
                        ? "bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
                        : trf.status === "Ready for Pickup"
                        ? "bg-accent-sky dark:bg-dark-surface-container-high text-accent-sky-ink dark:text-dark-tertiary"
                        : "bg-status-pending-bg dark:bg-dark-surface-container text-status-pending dark:text-accent-yellow"
                    }`}
                  >
                    {trf.status}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectResource(trf.resourceId)}
                  className="text-left font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface hover:underline cursor-pointer"
                >
                  {trf.resourceTitle}
                </button>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {trf.fromOrg} → {trf.toOrg} · {trf.city} · {trf.quantity} units ·{" "}
                  Scheduled {trf.scheduledDate}
                </p>
                <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {trf.notes}
                </p>
              </div>

              {nextLabel && (
                <button
                  type="button"
                  onClick={() => onAdvanceStatus(trf.id)}
                  className="self-start lg:self-center px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-95 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                >
                  {nextLabel}
                </button>
              )}
            </article>
          );
        })}
      </section>
    </main>
  );
}
