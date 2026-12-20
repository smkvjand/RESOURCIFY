import { Database, ShieldCheck } from "lucide-react";
import type {
  OrganisationRecord,
  ReportRecord,
  ResourceRecord,
  TransferRecord,
  VerificationStatus,
} from "../../types/domain";

interface AdminViewProps {
  organisations: OrganisationRecord[];
  resources: ResourceRecord[];
  reports: ReportRecord[];
  transfers: TransferRecord[];
  onVerifyOrg: (orgId: string, status: VerificationStatus) => Promise<void>;
  onModerateResource: (resourceId: string, status: ResourceRecord["status"]) => Promise<void>;
  onSeedSampleData: () => Promise<void>;
}

export function AdminView({
  organisations,
  resources,
  reports,
  transfers,
  onVerifyOrg,
  onModerateResource,
  onSeedSampleData,
}: AdminViewProps) {
  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-xl">
      <section className="flex flex-wrap items-end justify-between gap-4 px-1">
        <div className="space-y-1.5">
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg inline-flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-light-primary dark:text-dark-primary" />
            <span>Admin console</span>
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Verify organisations, moderate listings, review reports, and manage sample data.
          </p>
        </div>
        <button
          type="button"
          onClick={onSeedSampleData}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md cursor-pointer"
        >
          <Database className="w-4 h-4" />
          <span>Seed Sample Data</span>
        </button>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl">
        {/* Organisation Verification */}
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-4">
          <h2 className="font-headline text-title-lg">Organisations ({organisations.length})</h2>
          <div className="space-y-3">
            {organisations.map((org) => (
              <div
                key={org.id}
                className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-headline text-title-md truncate">{org.name}</p>
                  <p className="text-label-sm text-light-on-surface-variant capitalize">
                    {org.type} · {org.city} · {org.verificationStatus}
                  </p>
                </div>
                {org.verificationStatus !== "verified" ? (
                  <button
                    type="button"
                    onClick={() => onVerifyOrg(org.id, "verified")}
                    className="px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary text-label-sm shrink-0 cursor-pointer"
                  >
                    Verify
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onVerifyOrg(org.id, "unverified")}
                    className="px-3.5 py-1.5 rounded-full bg-light-surface-container text-label-sm shrink-0 cursor-pointer"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Reports & Listings Moderation */}
        <div className="space-y-gutter-lg">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-3">
            <h2 className="font-headline text-title-lg">Reported listings ({reports.length})</h2>
            {reports.length === 0 ? (
              <p className="text-body-md text-light-on-surface-variant">No open reports.</p>
            ) : (
              reports.map((rep) => (
                <div key={rep.id} className="rounded-lg bg-light-surface-container-low p-4 space-y-1">
                  <p className="font-mono text-label-sm">{rep.resourceId} · {rep.status}</p>
                  <p className="text-body-md">{rep.reason}</p>
                </div>
              ))
            )}
          </div>

          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-3">
            <h2 className="font-headline text-title-lg">Listings moderation ({resources.length})</h2>
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {resources.map((res) => (
                <div key={res.id} className="flex items-center justify-between gap-3 py-2 border-b border-light-outline-variant/40">
                  <div className="min-w-0">
                    <p className="text-label-lg truncate">{res.title}</p>
                    <p className="text-label-sm text-light-on-surface-variant capitalize">{res.status} · {res.city}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onModerateResource(res.id, res.status === "removed" ? "available" : "removed")
                    }
                    className="px-3 py-1 rounded-full bg-light-surface-container-low text-label-sm shrink-0 cursor-pointer"
                  >
                    {res.status === "removed" ? "Restore" : "Remove"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm">
            <h2 className="font-headline text-title-lg">Transfers overview</h2>
            <p className="text-body-md text-light-on-surface-variant tabular-nums">
              {transfers.length} tracked · {transfers.filter((t) => t.status === "completed").length} completed
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
