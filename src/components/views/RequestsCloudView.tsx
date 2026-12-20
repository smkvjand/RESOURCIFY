import { useState } from "react";
import type { OrganisationRecord, ResourceRequestRecord } from "../../types/domain";

interface RequestsCloudViewProps {
  requests: ResourceRequestRecord[];
  organisation: OrganisationRecord | null;
  onAction: (req: ResourceRequestRecord, status: "approved" | "rejected" | "cancelled") => Promise<void>;
  onSelectResource: (id: string) => void;
}

export function RequestsCloudView({
  requests,
  organisation,
  onAction,
  onSelectResource,
}: RequestsCloudViewProps) {
  const [tab, setTab] = useState<"incoming" | "outgoing">("incoming");

  const incoming = requests.filter((r) => r.providerOrganisationId === organisation?.id);
  const outgoing = requests.filter((r) => r.requesterOrganisationId === organisation?.id);
  const visible = tab === "incoming" ? incoming : outgoing;

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-lg">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-1">
        <div className="space-y-1.5">
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg">
            Request management.
          </h1>
          <p className="text-body-lg text-light-on-surface-variant">
            Review incoming requests, approve transfers, or track your outgoing requests.
          </p>
        </div>
        <div className="inline-flex p-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container">
          <button
            type="button"
            onClick={() => setTab("incoming")}
            className={`px-4 py-1.5 rounded-full text-label-md cursor-pointer ${
              tab === "incoming" ? "bg-light-surface-container-lowest dark:bg-dark-surface-container-high shadow-sm" : ""
            }`}
          >
            Incoming ({incoming.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("outgoing")}
            className={`px-4 py-1.5 rounded-full text-label-md cursor-pointer ${
              tab === "outgoing" ? "bg-light-surface-container-lowest dark:bg-dark-surface-container-high shadow-sm" : ""
            }`}
          >
            Outgoing ({outgoing.length})
          </button>
        </div>
      </section>

      {visible.length === 0 ? (
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-12 text-center shadow-sm">
          <p className="text-body-md text-light-on-surface-variant">
            No {tab} requests yet.
          </p>
        </div>
      ) : (
        <section className="space-y-4">
          {visible.map((req) => (
            <article
              key={req.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="font-mono text-label-sm text-light-on-surface-variant capitalize">
                  {req.id} · {req.status}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectResource(req.resourceId)}
                  className="text-left font-headline text-title-lg hover:underline cursor-pointer"
                >
                  {req.resourceTitle}
                </button>
                <p className="text-body-md text-light-on-surface-variant">
                  {req.message}
                </p>
                <p className="text-label-md text-light-on-surface-variant tabular-nums">
                  {req.requesterOrgName} → {req.providerOrgName} · {req.quantity} units
                </p>
              </div>

              {req.status === "requested" && (
                <div className="flex items-center gap-2 shrink-0">
                  {tab === "incoming" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onAction(req, "approved")}
                        className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary text-label-md cursor-pointer"
                      >
                        Approve &amp; Schedule
                      </button>
                      <button
                        type="button"
                        onClick={() => onAction(req, "rejected")}
                        className="px-4 py-2 rounded-full bg-light-surface-container-low text-label-md cursor-pointer"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAction(req, "cancelled")}
                      className="px-4 py-2 rounded-full bg-light-surface-container-low text-label-md cursor-pointer"
                    >
                      Cancel Request
                    </button>
                  )}
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
