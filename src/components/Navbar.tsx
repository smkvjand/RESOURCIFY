import {
  ArrowLeft,
  Compass,
  Home,
  Leaf,
  Moon,
  PlusCircle,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import type { OrgProfile, PageRoute } from "../types";

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  pendingMatchesCount: number;
  profile: OrgProfile;
}

const DESKTOP_LINKS: Array<{ route: PageRoute; label: string }> = [
  { route: "home", label: "Home" },
  { route: "discover", label: "Discover" },
  { route: "share", label: "Share Resources" },
  { route: "requests", label: "Requests" },
  { route: "matches", label: "Matches" },
  { route: "transfers", label: "Transfers" },
  { route: "impact", label: "Impact" },
  { route: "profile", label: "Profile" },
];

export function Navbar({
  currentRoute,
  onNavigate,
  isDark,
  onToggleTheme,
  pendingMatchesCount,
  profile,
}: NavbarProps) {
  const isNavActive = (route: PageRoute) => {
    if (currentRoute === "resource" && route === "discover") return true;
    return currentRoute === route;
  };

  return (
    <>
      {/* Desktop Floating Liquid Glass Navigation */}
      <div className="hidden lg:block sticky top-4 z-40 px-gutter-lg">
        <header className="max-w-7xl mx-auto bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-lowest/75 backdrop-blur-xl border border-soft-white/70 dark:border-dark-outline-variant/60 shadow-lg rounded-full px-3 py-2 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2.5 pl-1 pr-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary shrink-0 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <Leaf className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            </span>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface tracking-tight whitespace-nowrap">
              RESOURCIFY
            </span>
          </button>

          <nav
            className="flex items-center gap-1"
            aria-label="Primary navigation"
          >
            {DESKTOP_LINKS.map((link) => {
              const active = isNavActive(link.route);
              return (
                <button
                  key={link.route}
                  type="button"
                  onClick={() => onNavigate(link.route)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                    active
                      ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                      : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                  }`}
                >
                  <span>{link.label}</span>
                  {link.route === "matches" && pendingMatchesCount > 0 && (
                    <span
                      className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full font-mono text-label-sm tabular-nums ${
                        active
                          ? "bg-soft-white/20 text-light-on-primary dark:bg-dark-on-primary/20 dark:text-dark-on-primary"
                          : "bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container"
                      }`}
                    >
                      {pendingMatchesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 pr-1 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle dark appearance"
              className="w-9 h-9 rounded-full bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 text-light-on-surface dark:text-dark-on-surface flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-95 transition-all duration-state-change cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4 shrink-0" strokeWidth={1.85} />
              ) : (
                <Moon className="w-4 h-4 shrink-0" strokeWidth={1.85} />
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate("profile")}
              className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-light-primary-container/80 dark:bg-dark-primary-container/80 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center font-body text-label-md">
                {profile.initials}
              </span>
              <span className="font-body text-label-md text-light-on-primary-container dark:text-dark-on-primary-container whitespace-nowrap">
                {profile.shortName}
              </span>
            </button>
          </div>
        </header>
      </div>

      {/* Mobile Minimal Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-light-surface/80 dark:bg-dark-surface/80 backdrop-blur-xl px-4 py-3 flex items-center justify-between">
        {currentRoute === "resource" ? (
          <button
            type="button"
            onClick={() => onNavigate("discover")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm text-light-on-surface dark:text-dark-on-surface font-body text-label-md cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            <span>Discover</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <Leaf className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            </span>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              RESOURCIFY
            </span>
          </button>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark appearance"
            className="w-9 h-9 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm text-light-on-surface dark:text-dark-on-surface flex items-center justify-center cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            ) : (
              <Moon className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Floating Bottom Liquid Glass Dock */}
      <nav
        className="lg:hidden fixed bottom-4 inset-x-4 z-40 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-xl border border-soft-white/70 dark:border-dark-outline-variant/60 shadow-xl rounded-full px-2 py-1.5 flex items-center justify-around"
        aria-label="Mobile navigation"
      >
        {(
          [
            { route: "home", label: "Home", icon: Home },
            { route: "discover", label: "Discover", icon: Compass },
            { route: "share", label: "Share", icon: PlusCircle },
            { route: "matches", label: "Matches", icon: Sparkles },
            { route: "profile", label: "Profile", icon: User },
          ] as const
        ).map(({ route, label, icon: Icon }) => {
          const active = isNavActive(route);
          return (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
              aria-current={active ? "page" : undefined}
              className={`min-w-0 flex flex-col items-center gap-0.5 px-3 py-1 rounded-full transition-colors cursor-pointer ${
                active
                  ? "bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
                  : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.85} />
              <span className="font-body text-label-sm">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
