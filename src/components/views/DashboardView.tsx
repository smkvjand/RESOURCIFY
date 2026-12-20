import { ArrowRight, Compass, PlusCircle, Sparkles, Inbox } from "lucide-react";
import type {
  AppRoute,
  OrganisationRecord,
  ResourceRecord,
  ResourceRequestRecord,
  TransferRecord,
} from "../../types/domain";
import type { MatchResult } from "../../lib/search/matching";
import { SmartImage } from "../SmartImage";

interface DashboardViewProps {
  organisation: OrganisationRecord | null;
  resources: ResourceRecord[];
  matches: MatchResult[];
  requests: ResourceRequestRecord[];
  transfers: TransferRecord[];
  onNavigate: (r: AppRoute) => void;
  onSelectResource: (id: string) => void;
}

export function DashboardView({
  organisation,
  resources,
  matches,
  requests,
  transfers,
  onNavigate,
  onSelectResource,
}: DashboardViewProps) {
  const completedTransfers = transfers.filter((t) => t.status === "completed");
  const totalUnitsMoved = completedTransfers.reduce((sum, t) => sum + t.quantity, 0);
  const myListings = resources.filter((r) => r.organisationId === organisation?.id);
  const incoming = requests.filter(
    (r) => r.providerOrganisationId === organisation?.id && r.status === "requested"
  );
  const outgoing = requests.filter((r) => r.requesterOrganisationId === organisation?.id);
  const pendingTransfers = transfers.filter(
    (t) => t.status !== "completed" && t.status !== "cancelled"
  );
  const supportedOrgs = new Set(completedTransfers.map((t) => t.recipientOrganisationId)).size;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-xl">
      <section className="space-y-1.5 px-1">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          {greeting}, {organisation?.name || "Partner"}.
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Let&apos;s give useful things a second life.
        </p>
      </section>

      {/* Asymmetrical Widget Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Impact Widget */}
        <div className="lg:col-span-7 bg-light-primary-container dark:bg-dark-primary-container rounded-xl p-6 lg:p-8 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md text-light-on-primary-container dark:text-dark-on-primary-container">
              Your impact
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("impact")}
              className="text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              View full report
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Units moved", val: totalUnitsMoved },
              { label: "Orgs supported", val: supportedOrgs },
              { label: "Completed", val: completedTransfers.length },
              { label: "Available lots", val: resources.filter((r) => r.status === "available").length },
            ].map((stat) => (
              <div key={stat.label} className="space-y-1">
                <p className="font-headline text-headline-lg text-light-primary dark:text-dark-primary tabular-nums">
                  {stat.val}
                </p>
                <p className="text-label-sm text-light-on-primary-container/80 dark:text-dark-on-primary-container/80">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions Widget */}
        <div className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-4">
          <h2 className="font-headline text-title-lg">Quick actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { r: "create-resource" as const, label: "Share Resource", icon: PlusCircle, bg: "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary" },
              { r: "discover" as const, label: "Find Resources", icon: Compass, bg: "bg-accent-sky text-accent-sky-ink dark:bg-dark-surface-container-high dark:text-dark-on-surface" },
              { r: "create-request" as const, label: "Request Need", icon: Inbox, bg: "bg-accent-yellow text-accent-yellow-ink dark:bg-dark-surface-container dark:text-dark-on-surface" },
              { r: "matches" as const, label: "View Matches", icon: Sparkles, bg: "bg-accent-lavender text-accent-lavender-ink dark:bg-dark-surface-container-high dark:text-dark-on-surface" },
            ].map(({ r, label, icon: Icon, bg }) => (
              <button
                key={label}
                type="button"
                onClick={() => onNavigate(r)}
                className={`rounded-lg p-4 text-left flex flex-col gap-2.5 hover:opacity-95 transition-opacity cursor-pointer ${bg}`}
              >
                <Icon className="w-5 h-5" strokeWidth={1.85} />
                <span className="text-label-md">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Your Activity + Recommended Matches */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-4">
          <h2 className="font-headline text-title-lg">Your activity</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Active listings", val: myListings.length, r: "discover" as const },
              { label: "Incoming requests", val: incoming.length, r: "requests" as const },
              { label: "Outgoing requests", val: outgoing.length, r: "requests" as const },
              { label: "Pending transfers", val: pendingTransfers.length, r: "transfers" as const },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.r)}
                className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-4 text-left hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                <p className="font-headline text-headline-md tabular-nums">{item.val}</p>
                <p className="text-label-sm text-light-on-surface-variant">{item.label}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-title-lg">Recommended matches</h2>
            <button
              type="button"
              onClick={() => onNavigate("matches")}
              className="text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              See all ({matches.length})
            </button>
          </div>
          {matches.length === 0 ? (
            <p className="text-body-md text-light-on-surface-variant">
              No active matches yet. Post a resource listing or open need to activate matching.
            </p>
          ) : (
            <div className="space-y-3">
              {matches.slice(0, 2).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectResource(m.resource.id)}
                  className="w-full text-left rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-4 flex items-center justify-between gap-4 hover:bg-light-surface-container transition-colors cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="font-headline text-title-md truncate">
                      {m.resource.title} → {m.need.organisationName}
                    </p>
                    <p className="text-label-md text-light-on-surface-variant line-clamp-2">
                      {m.explanation}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-light-primary dark:text-dark-primary" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Shared */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-headline text-headline-md">Recently shared</h2>
          <button
            type="button"
            onClick={() => onNavigate("discover")}
            className="text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
          >
            Browse Discover
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {resources.slice(0, 3).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectResource(item.id)}
              className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <SmartImage src={item.imageUrl} alt={item.title} className="w-full h-44 object-cover" />
              <div className="p-5 space-y-1">
                <p className="text-label-sm text-light-on-surface-variant">
                  {item.category} · {item.city}
                </p>
                <h3 className="font-headline text-title-md">{item.title}</h3>
                <p className="text-label-md text-light-on-surface-variant tabular-nums">
                  {item.organisationName} · {item.quantity} units
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
