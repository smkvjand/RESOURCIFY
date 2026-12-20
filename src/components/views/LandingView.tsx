import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, BookOpen, Laptop, Armchair, Package } from "lucide-react";
import { STITCH_IMAGES } from "../../data/seedData";
import { COMMUNITY_STORIES } from "../../data/resourcifySeed";
import type { AppRoute, OrganisationRecord, ResourceRecord } from "../../types/domain";
import { SmartImage } from "../SmartImage";

interface LandingViewProps {
  resources: ResourceRecord[];
  organisations: OrganisationRecord[];
  onNavigate: (r: AppRoute) => void;
  onSelectResource: (id: string) => void;
}

export function LandingView({
  resources,
  organisations,
  onNavigate,
  onSelectResource,
}: LandingViewProps) {
  const isDemo = resources.length === 0 || resources.every((r) => r.isSample);
  const totalUnits = resources.reduce((sum, r) => sum + r.quantity, 0);

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-12 pb-28 lg:pb-20 space-y-section">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch"
      >
        <div className="lg:col-span-7 flex flex-col justify-between gap-8 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-8 lg:p-12 shadow-sm">
          <div className="space-y-4">
            <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Give unused resources a second purpose.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
              Connect surplus resources with the organisations and communities that need them. Less waste. More impact.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("discover")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg hover:opacity-95 transition-opacity cursor-pointer"
            >
              <span>Find Resources</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("create-resource")}
              className="px-6 py-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-label-lg hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              Share Resources
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl overflow-hidden shadow-sm min-h-[280px]">
          <SmartImage
            src={STITCH_IMAGES.heroRedistribution}
            alt="Educational supplies, books, and furniture organised for redistribution"
            className="w-full h-full object-cover min-h-[280px]"
          />
        </div>
      </motion.section>

      {/* How It Works */}
      <section className="space-y-5">
        <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          How it works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {[
            {
              step: "01. List",
              desc: "Publish surplus textbooks, laptops, furniture, or supplies in under a minute.",
              bg: "bg-light-primary-container dark:bg-dark-primary-container",
            },
            {
              step: "02. Match",
              desc: "Rule-based matching connects listings with organisations in the same city or state.",
              bg: "bg-accent-sky dark:bg-dark-surface-container-high",
            },
            {
              step: "03. Redistribute",
              desc: "Approve requests, schedule pickups with handover codes, and track real impact.",
              bg: "bg-accent-lime dark:bg-dark-surface-container",
            },
          ].map((item) => (
            <div key={item.step} className={`rounded-xl p-7 space-y-2 ${item.bg}`}>
              <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                {item.step}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-5">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Featured categories
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
          {[
            { label: "Education and Books", icon: BookOpen },
            { label: "Computers and Electronics", icon: Laptop },
            { label: "Furniture", icon: Armchair },
            { label: "Office Supplies", icon: Package },
          ].map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => onNavigate("discover")}
              className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-5 shadow-sm text-left space-y-3 hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <Icon className="w-5 h-5 text-light-primary dark:text-dark-primary" strokeWidth={1.85} />
              <p className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                {label}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Recently Shared */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Recently shared {isDemo && <span className="text-body-md text-light-on-surface-variant">(sample data)</span>}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("discover")}
            className="text-label-lg text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
          >
            Browse all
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
              <SmartImage
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-5 space-y-1">
                <p className="text-label-sm text-light-on-surface-variant">
                  {item.category} · {item.city}
                </p>
                <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {item.title}
                </h3>
                <p className="text-label-md text-light-on-surface-variant tabular-nums">
                  {item.organisationName} · {item.quantity} units
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Organisations */}
      <section className="space-y-5">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Organisations making an impact
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {organisations.slice(0, 6).map((org) => (
            <div
              key={org.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-5 shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-title-md truncate">{org.name}</h3>
                {org.verificationStatus === "verified" && (
                  <BadgeCheck className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" />
                )}
              </div>
              <p className="text-label-md text-light-on-surface-variant">
                {org.type} · {org.city}, {org.state}
                {org.isSample ? " · Demo" : ""}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Stories */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        {COMMUNITY_STORIES.map((story) => (
          <blockquote
            key={story.id}
            className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-xl p-6 space-y-4 flex flex-col justify-between"
          >
            <p className="text-body-md text-light-on-surface dark:text-dark-on-surface">
              “{story.quote}”
            </p>
            <footer className="text-label-md text-light-on-surface-variant">
              {story.author} · {story.role} ({story.city})
            </footer>
          </blockquote>
        ))}
      </section>

      {/* Impact Stats & Final CTA */}
      <section className="bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container rounded-xl p-8 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-2 max-w-xl">
          <h2 className="font-headline text-headline-lg text-balance">
            Nothing useful should go to waste.
          </h2>
          <p className="text-body-lg opacity-90 tabular-nums">
            {totalUnits} units across {resources.length} listings and {organisations.length} organisations {isDemo ? "(demonstration dataset)" : "(live database)"}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("auth")}
          className="self-start lg:self-center px-7 py-3 rounded-full bg-soft-white text-deep-forest text-label-lg whitespace-nowrap hover:opacity-95 cursor-pointer"
        >
          Get Started Free
        </button>
      </section>
    </main>
  );
}
