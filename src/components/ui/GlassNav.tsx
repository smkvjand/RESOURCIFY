import {
  Compass,
  Home,
  LayoutGrid,
  Leaf,
  Moon,
  PlusCircle,
  Shield,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import type { AppRoute, OrganisationRecord } from "../../types/domain";

interface GlassNavProps {
  route: AppRoute;
  onNavigate: (r: AppRoute) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isSignedIn: boolean;
  isAdmin: boolean;
  organisation: OrganisationRecord | null;
  matchCount: number;
}

export function GlassNav({
  route,
  onNavigate,
  isDark,
  onToggleTheme,
  isSignedIn,
  isAdmin,
  organisation,
  matchCount,
}: GlassNavProps) {
  const isActive = (r: AppRoute) =>
    route === r || (route === "resource" && r === "discover");

  const initials = (organisation?.name || "RS")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const appLinks: Array<{ r: AppRoute; label: string }> = [
    { r: "dashboard", label: "Dashboard" },
    { r: "discover", label: "Discover" },
    { r: "create-resource", label: "Share" },
    { r: "matches", label: "Matches" },
    { r: "requests", label: "Requests" },
    { r: "transfers", label: "Transfers" },
    { r: "impact", label: "Impact" },
  ];

  const guestLinks: Array<{ r: AppRoute; label: string }> = [
    { r: "landing", label: "Home" },
    { r: "discover", label: "Discover" },
    { r: "matches", label: "Matches" },
    { r: "impact", label: "Impact" },
  ];

  const links = isSignedIn ? appLinks : guestLinks;

  return (
    <>
      {/* Desktop Floating Liquid Glass Header */}
      <div className="hidden lg:block sticky top-4 z-40 px-gutter-lg">
        <header className="max-w-7xl mx-auto bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-lowest/75 backdrop-blur-xl border border-soft-white/70 dark:border-dark-outline-variant/60 shadow-lg rounded-full px-3 py-2 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate(isSignedIn ? "dashboard" : "landing")}
            className="flex items-center gap-2.5 pl-1 pr-2 rounded-full shrink-0 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <Leaf className="w-4 h-4" strokeWidth={1.85} />
            </span>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface tracking-tight whitespace-nowrap">
              RESOURCIFY
            </span>
          </button>

          <nav className="flex items-center gap-1" aria-label="Primary navigation">
            {links.map((item) => {
              const active = isActive(item.r);
              return (
                <button
                  key={item.r}
                  type="button"
                  onClick={() => onNavigate(item.r)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-body text-label-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                      : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.r === "matches" && matchCount > 0 && (
                    <span
                      className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full font-mono text-label-sm tabular-nums ${
                        active
                          ? "bg-soft-white/20 text-light-on-primary"
                          : "bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
                      }`}
                    >
                      {matchCount}
                    </span>
                  )}
                </button>
              );
            })}
            {isSignedIn && isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate("admin")}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-body text-label-lg whitespace-nowrap shrink-0 cursor-pointer ${
                  route === "admin"
                    ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                }`}
              >
                <Shield className="w-3.5 h-3.5" strokeWidth={1.85} />
                <span>Admin</span>
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2 pr-1 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle dark appearance"
              className="w-9 h-9 rounded-full bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 text-light-on-surface dark:text-dark-on-surface flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {isSignedIn ? (
              <button
                type="button"
                onClick={() => onNavigate("profile")}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-light-primary-container/80 dark:bg-dark-primary-container/80 cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center text-label-md">
                  {initials}
                </span>
                <span className="text-label-md text-light-on-primary-container dark:text-dark-on-primary-container max-w-[110px] truncate">
                  {organisation?.name?.split(" ")[0] || "Account"}
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onNavigate("auth")}
                  className="px-4 py-1.5 rounded-full text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container whitespace-nowrap cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("auth")}
                  className="px-4 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg whitespace-nowrap cursor-pointer"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        </header>
      </div>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-light-surface/80 dark:bg-dark-surface/80 backdrop-blur-xl px-4 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate(isSignedIn ? "dashboard" : "landing")}
          className="flex items-center gap-2 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
            <Leaf className="w-4 h-4" />
          </span>
          <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            RESOURCIFY
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark appearance"
            className="w-9 h-9 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm text-light-on-surface dark:text-dark-on-surface flex items-center justify-center cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          {!isSignedIn && (
            <button
              type="button"
              onClick={() => onNavigate("auth")}
              className="px-3.5 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Mobile Floating Bottom Liquid Glass Dock */}
      <nav
        className="lg:hidden fixed bottom-4 inset-x-4 z-40 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-xl border border-soft-white/70 dark:border-dark-outline-variant/60 shadow-xl rounded-full px-2 py-1.5 flex items-center justify-around"
        aria-label="Mobile navigation"
      >
        {(
          [
            {
              r: isSignedIn ? "dashboard" : "landing",
              label: isSignedIn ? "Home" : "Home",
              icon: isSignedIn ? LayoutGrid : Home,
            },
            { r: "discover", label: "Discover", icon: Compass },
            { r: "create-resource", label: "Share", icon: PlusCircle },
            { r: "matches", label: "Matches", icon: Sparkles },
            { r: isSignedIn ? "profile" : "auth", label: "Profile", icon: User },
          ] as const
        ).map(({ r, label, icon: Icon }) => {
          const active = isActive(r);
          return (
            <button
              key={label}
              type="button"
              onClick={() => onNavigate(r)}
              aria-current={active ? "page" : undefined}
              className={`min-w-0 flex flex-col items-center gap-0.5 px-3 py-1 rounded-full cursor-pointer ${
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
