import type { MatchItem } from "../types";
import { SmartImage } from "./SmartImage";

interface MatchesViewProps {
  matches: MatchItem[];
  onApprove: (matchId: string) => void;
  onDecline: (matchId: string) => void;
  onSelectResource: (id: string) => void;
}

export function MatchesView({
  matches,
  onApprove,
  onDecline,
  onSelectResource,
}: MatchesViewProps) {
  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-lg">
      <section className="space-y-1.5 px-1">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          Suggested matches.
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Approve compatible resource pairings to schedule a coordinated handover.
        </p>
      </section>

      <section className="space-y-4">
        {matches.map((match) => (
          <article
            key={match.id}
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-5 lg:p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
          >
            <div className="md:col-span-3">
              <button
                type="button"
                onClick={() => onSelectResource(match.resourceId)}
                className="block w-full rounded-lg overflow-hidden cursor-pointer"
              >
                <SmartImage
                  src={match.image}
                  alt={match.resourceTitle}
                  className="w-full h-36 object-cover"
                  fallbackLabel={match.resourceTitle}
                />
              </button>
            </div>

            <div className="md:col-span-6 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {match.id}
                </span>
                <span
                  className={`px-3 py-0.5 rounded-full font-body text-label-sm ${
                    match.status === "Pending"
                      ? "bg-status-pending-bg dark:bg-dark-surface-container text-status-pending dark:text-accent-yellow"
                      : match.status === "Approved"
                      ? "bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
                      : "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  }`}
                >
                  {match.status}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectResource(match.resourceId)}
                className="text-left font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface hover:underline cursor-pointer"
              >
                {match.resourceTitle}
              </button>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Paired with <span className="text-light-on-surface dark:text-dark-on-surface">{match.counterpartyOrg}</span> ({match.counterpartyCity}) for {match.requestTitle}
              </p>
              <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {match.quantity} units · {match.compatibilityNote}
              </p>
            </div>

            <div className="md:col-span-3 flex md:flex-col gap-2 justify-end">
              {match.status === "Pending" ? (
                <>
                  <button
                    type="button"
                    onClick={() => onApprove(match.id)}
                    className="flex-1 md:flex-none px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-95 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                  >
                    Approve Match
                  </button>
                  <button
                    type="button"
                    onClick={() => onDecline(match.id)}
                    className="flex-1 md:flex-none px-5 py-2.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-md hover:bg-light-surface-container transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Decline
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelectResource(match.resourceId)}
                  className="px-5 py-2.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-md whitespace-nowrap cursor-pointer"
                >
                  Open Listing
                </button>
              )}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
