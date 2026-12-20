import type { MatchResult } from "../../lib/search/matching";
import { SmartImage } from "../SmartImage";

interface MatchesCloudViewProps {
  matches: MatchResult[];
  onSelectResource: (id: string) => void;
  onCreateRequestClick: () => void;
}

export function MatchesCloudView({
  matches,
  onSelectResource,
  onCreateRequestClick,
}: MatchesCloudViewProps) {
  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-lg">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-1">
        <div className="space-y-1.5">
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg">
            Intelligent matches.
          </h1>
          <p className="text-body-lg text-light-on-surface-variant">
            Rule-based pairings computed from category, quantity, and city/state compatibility.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateRequestClick}
          className="self-start sm:self-auto px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg whitespace-nowrap cursor-pointer"
        >
          Post a Resource Need
        </button>
      </section>

      {matches.length === 0 ? (
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-12 text-center shadow-sm space-y-2">
          <h2 className="font-headline text-headline-md">No compatible matches yet</h2>
          <p className="text-body-md text-light-on-surface-variant">
            Matches appear automatically when available listings align with open resource needs.
          </p>
        </div>
      ) : (
        <section className="space-y-4">
          {matches.map((m) => (
            <article
              key={m.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
            >
              <div className="md:col-span-3 rounded-lg overflow-hidden">
                <SmartImage
                  src={m.resource.imageUrl}
                  alt={m.resource.title}
                  className="w-full h-36 object-cover"
                />
              </div>
              <div className="md:col-span-6 space-y-2">
                <p className="text-label-sm text-light-on-surface-variant">
                  {m.matchedReasons.join(" · ")}
                </p>
                <h2 className="font-headline text-title-lg">
                  {m.resource.title} → {m.need.organisationName}
                </h2>
                <p className="text-body-md text-light-on-surface-variant">
                  {m.explanation}
                </p>
                <p className="text-label-md text-light-on-surface-variant tabular-nums">
                  {m.resource.organisationName} ({m.resource.city}) · {m.resource.quantity} available / {m.need.quantity} requested
                </p>
              </div>
              <div className="md:col-span-3 flex md:justify-end">
                <button
                  type="button"
                  onClick={() => onSelectResource(m.resource.id)}
                  className="w-full md:w-auto px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg whitespace-nowrap cursor-pointer"
                >
                  View &amp; Request
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
