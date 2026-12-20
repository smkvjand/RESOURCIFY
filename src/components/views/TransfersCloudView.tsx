import type { TransferRecord, TransferStatus } from "../../types/domain";

interface TransfersCloudViewProps {
  transfers: TransferRecord[];
  onAdvanceStatus: (trf: TransferRecord, next: TransferStatus) => Promise<void>;
  onSelectResource: (id: string) => void;
}

const NEXT_STEP: Record<TransferStatus, { label: string; next: TransferStatus } | null> = {
  requested: { label: "Approve", next: "approved" },
  approved: { label: "Schedule Collection", next: "scheduled" },
  scheduled: { label: "Confirm Handover Complete", next: "completed" },
  completed: null,
  cancelled: null,
};

export function TransfersCloudView({
  transfers,
  onAdvanceStatus,
  onSelectResource,
}: TransfersCloudViewProps) {
  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-lg">
      <section className="space-y-1.5 px-1">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg">
          Transfer tracking.
        </h1>
        <p className="text-body-lg text-light-on-surface-variant">
          Track approvals, collection schedules, handover codes, and completed redistributions.
        </p>
      </section>

      {transfers.length === 0 ? (
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-12 text-center shadow-sm">
          <p className="text-body-md text-light-on-surface-variant">
            No transfers scheduled yet. Approve an incoming request to start tracking a handover.
          </p>
        </div>
      ) : (
        <section className="space-y-4">
          {transfers.map((trf) => {
            const action = NEXT_STEP[trf.status];
            return (
              <article
                key={trf.id}
                className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="font-mono text-label-sm text-light-on-surface-variant capitalize">
                    {trf.id} · Code {trf.handoverCode} · {trf.status}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectResource(trf.resourceId)}
                    className="text-left font-headline text-title-lg hover:underline cursor-pointer"
                  >
                    {trf.resourceTitle}
                  </button>
                  <p className="text-body-md text-light-on-surface-variant tabular-nums">
                    {trf.providerOrgName} → {trf.recipientOrgName} · {trf.quantity} units · Collection {trf.scheduledDate}
                  </p>
                </div>

                {action && (
                  <button
                    type="button"
                    onClick={() => onAdvanceStatus(trf, action.next)}
                    className="self-start lg:self-center px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md whitespace-nowrap cursor-pointer"
                  >
                    {action.label}
                  </button>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
