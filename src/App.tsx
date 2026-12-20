import { useCallback, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { Check } from "lucide-react";
import {
  ADMIN_EMAIL,
  auth,
  testFirestoreConnection,
} from "./lib/firebase/client";
import {
  adminSeedSampleData,
  adminSetResourceStatus,
  adminVerifyOrganisation,
  createDirectRequest,
  createResourceListing,
  createResourceNeed,
  fetchPublicNeeds,
  fetchPublicOrganisations,
  fetchPublicResources,
  fetchReports,
  fetchSavedResourceIds,
  fetchUserBundle,
  fetchUserRequests,
  fetchUserTransfers,
  submitListingReport,
  toggleSavedResource,
  updateOrganisationProfile,
  updateRequestStatus,
  updateTransferStatus,
  updateUserPrivatePrefs,
  updateUserRole,
} from "./lib/services/firestoreService";
import { computeResourceMatches } from "./lib/search/matching";
import {
  SAMPLE_NEEDS,
  SAMPLE_ORGANISATIONS,
  SAMPLE_RESOURCES,
} from "./data/resourcifySeed";
import type {
  AppRoute,
  OrganisationRecord,
  ReportRecord,
  ResourceNeedRecord,
  ResourceRecord,
  ResourceRequestRecord,
  TransferRecord,
  TransferStatus,
  UserPrivateRecord,
  UserProfileRecord,
  UserRole,
  VerificationStatus,
} from "./types/domain";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { GlassNav } from "./components/ui/GlassNav";
import { AuthView } from "./components/views/AuthView";
import { LandingView } from "./components/views/LandingView";
import { DashboardView } from "./components/views/DashboardView";
import { DiscoverCloudView } from "./components/views/DiscoverCloudView";
import { ResourceDetailCloudView } from "./components/views/ResourceDetailCloudView";
import { CreateResourceView } from "./components/views/CreateResourceView";
import { CreateRequestView } from "./components/views/CreateRequestView";
import { MatchesCloudView } from "./components/views/MatchesCloudView";
import { RequestsCloudView } from "./components/views/RequestsCloudView";
import { TransfersCloudView } from "./components/views/TransfersCloudView";
import { ImpactCloudView } from "./components/views/ImpactCloudView";
import { ProfileCloudView } from "./components/views/ProfileCloudView";
import { AdminView } from "./components/views/AdminView";

const PROTECTED_ROUTES: AppRoute[] = [
  "dashboard",
  "create-resource",
  "create-request",
  "requests",
  "transfers",
  "profile",
  "admin",
];

function parseHash(): { route: AppRoute; resourceId: string } {
  const hash = window.location.hash.replace(/^#/, "").trim();
  if (hash.startsWith("resource/")) {
    return { route: "resource", resourceId: hash.slice("resource/".length) };
  }
  const valid: AppRoute[] = [
    "landing", "auth", "dashboard", "discover", "resource",
    "create-resource", "create-request", "matches", "requests",
    "transfers", "impact", "profile", "admin",
  ];
  if (valid.includes(hash as AppRoute)) {
    return { route: hash as AppRoute, resourceId: "" };
  }
  return { route: "landing", resourceId: "" };
}

function ResourcifyApp() {
  const initial = useMemo(() => parseHash(), []);
  const [route, setRoute] = useState<AppRoute>(initial.route);
  const [selectedResourceId, setSelectedResourceId] = useState(initial.resourceId);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem("resourcify_theme") === "dark";
    } catch {
      return false;
    }
  });

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateRecord | null>(null);
  const [organisation, setOrganisation] = useState<OrganisationRecord | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  // Data state
  const [resources, setResources] = useState<ResourceRecord[]>(SAMPLE_RESOURCES);
  const [organisations, setOrganisations] = useState<OrganisationRecord[]>(SAMPLE_ORGANISATIONS);
  const [needs, setNeeds] = useState<ResourceNeedRecord[]>(SAMPLE_NEEDS);
  const [requests, setRequests] = useState<ResourceRequestRecord[]>([]);
  const [transfers, setTransfers] = useState<TransferRecord[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [reports, setReports] = useState<ReportRecord[]>([]);

  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const isAdmin = Boolean(
    fbUser?.emailVerified && fbUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  // Dark mode sync
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      localStorage.setItem("resourcify_theme", isDark ? "dark" : "light");
    } catch {
      // ignore
    }
  }, [isDark]);

  // Startup connection check + public Firestore catalog fetch
  useEffect(() => {
    let active = true;
    (async () => {
      await testFirestoreConnection();
      try {
        const [dbRes, dbOrgs, dbNeeds] = await Promise.all([
          fetchPublicResources(),
          fetchPublicOrganisations(),
          fetchPublicNeeds(),
        ]);
        if (!active) return;
        if (dbRes.length > 0) setResources(dbRes);
        if (dbOrgs.length > 0) setOrganisations(dbOrgs);
        if (dbNeeds.length > 0) setNeeds(dbNeeds);
      } catch {
        // Keep clearly-labelled sample dataset visible while offline or empty
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Auth listener & user-scoped data loading
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (!user) {
        setProfile(null);
        setPrivateInfo(null);
        setOrganisation(null);
        setNeedsOnboarding(false);
        setRequests([]);
        setTransfers([]);
        setSavedIds([]);
        setReports([]);
        setAuthReady(true);
        return;
      }

      try {
        const bundle = await fetchUserBundle(user.uid);
        if (!bundle.profile || !bundle.organisation) {
          setNeedsOnboarding(true);
          setProfile(null);
          setOrganisation(null);
        } else {
          setNeedsOnboarding(false);
          setProfile(bundle.profile);
          setPrivateInfo(bundle.privateInfo);
          setOrganisation(bundle.organisation);

          const adminFlag = Boolean(
            user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
          );
          const [reqs, trfs, saved] = await Promise.all([
            fetchUserRequests(user.uid, adminFlag),
            fetchUserTransfers(user.uid, adminFlag),
            fetchSavedResourceIds(user.uid),
          ]);
          setRequests(reqs);
          setTransfers(trfs);
          setSavedIds(saved);
          if (adminFlag) {
            const reps = await fetchReports().catch(() => []);
            setReports(reps);
          }
        }
      } catch {
        // Leave auth ready even if profile fetch hits permission error
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    const onHash = () => {
      const next = parseHash();
      setRoute(next.route);
      if (next.resourceId) setSelectedResourceId(next.resourceId);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.location.hash = next === "resource" ? `resource/${selectedResourceId}` : next;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [selectedResourceId]);

  const selectResource = useCallback((id: string) => {
    setSelectedResourceId(id);
    setRoute("resource");
    window.location.hash = `resource/${id}`;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const matches = useMemo(
    () => computeResourceMatches(resources, needs),
    [resources, needs]
  );

  const activeResource = useMemo(
    () => resources.find((r) => r.id === selectedResourceId) || resources[0] || SAMPLE_RESOURCES[0],
    [resources, selectedResourceId]
  );

  const similarResources = useMemo(
    () => resources.filter((r) => r.id !== activeResource.id).slice(0, 3),
    [resources, activeResource.id]
  );

  const savedResources = useMemo(
    () => resources.filter((r) => savedIds.includes(r.id)),
    [resources, savedIds]
  );

  // Route protection
  const effectiveRoute: AppRoute = useMemo(() => {
    if (!authReady) return route;
    if (fbUser && needsOnboarding) return "auth";
    if (route === "admin" && (!fbUser || !isAdmin)) return fbUser ? "dashboard" : "auth";
    if (PROTECTED_ROUTES.includes(route) && !fbUser) return "auth";
    return route;
  }, [authReady, fbUser, needsOnboarding, route, isAdmin]);

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change">
      <GlassNav
        route={effectiveRoute}
        onNavigate={navigate}
        isDark={isDark}
        onToggleTheme={() => setIsDark((p) => !p)}
        isSignedIn={Boolean(fbUser && profile)}
        isAdmin={isAdmin}
        organisation={organisation}
        matchCount={matches.length}
      />

      {effectiveRoute === "landing" && (
        <LandingView
          resources={resources}
          organisations={organisations}
          onNavigate={navigate}
          onSelectResource={selectResource}
        />
      )}

      {effectiveRoute === "auth" && (
        <AuthView
          firebaseUser={fbUser}
          needsOnboarding={needsOnboarding}
          onAuthenticated={(prof, org) => {
            if (prof && org) {
              setProfile(prof);
              setOrganisation(org);
              setNeedsOnboarding(false);
              setOrganisations((prev) => [org, ...prev.filter((o) => o.id !== org.id)]);
            }
            navigate("dashboard");
            showToast("Welcome to RESOURCIFY");
          }}
        />
      )}

      {effectiveRoute === "dashboard" && (
        <DashboardView
          organisation={organisation}
          resources={resources}
          matches={matches}
          requests={requests}
          transfers={transfers}
          onNavigate={navigate}
          onSelectResource={selectResource}
        />
      )}

      {effectiveRoute === "discover" && (
        <DiscoverCloudView
          resources={resources}
          onSelectResource={selectResource}
          onCreateClick={() => navigate(fbUser ? "create-resource" : "auth")}
        />
      )}

      {effectiveRoute === "resource" && activeResource && (
        <ResourceDetailCloudView
          resource={activeResource}
          similar={similarResources}
          isSaved={savedIds.includes(activeResource.id)}
          isSignedIn={Boolean(fbUser && organisation)}
          currentOrg={organisation}
          onBack={() => navigate("discover")}
          onSelectResource={selectResource}
          onPromptAuth={() => navigate("auth")}
          onToggleSave={async (resourceId) => {
            if (!fbUser) return navigate("auth");
            const saved = await toggleSavedResource(fbUser.uid, resourceId, savedIds.includes(resourceId));
            setSavedIds((prev) => (saved ? [...prev, resourceId] : prev.filter((id) => id !== resourceId)));
            showToast(saved ? "Saved to bookmarks" : "Removed from saved");
          }}
          onSubmitRequest={async (res, quantity, message) => {
            if (!fbUser || !organisation) return navigate("auth");
            const created = await createDirectRequest({
              resource: res,
              requesterOrg: organisation,
              quantity,
              message,
              uid: fbUser.uid,
            });
            setRequests((prev) => [created, ...prev]);
            showToast(`Request sent for ${quantity} units`);
          }}
          onReportListing={async (resourceId, reason) => {
            if (!fbUser) return navigate("auth");
            await submitListingReport(resourceId, fbUser.uid, reason);
            showToast("Report submitted for admin review");
          }}
        />
      )}

      {effectiveRoute === "create-resource" && organisation && fbUser && (
        <CreateResourceView
          organisation={organisation}
          onCreate={async (payload) => {
            const created = await createResourceListing({
              ...payload,
              organisation,
              uid: fbUser.uid,
            });
            setResources((prev) => [created, ...prev.filter((r) => !r.isSample), ...prev.filter((r) => r.isSample)]);
            selectResource(created.id);
            showToast("Resource listing published to Firestore");
            return created;
          }}
        />
      )}

      {effectiveRoute === "create-request" && organisation && fbUser && (
        <CreateRequestView
          organisation={organisation}
          needs={needs}
          onCreateNeed={async (input) => {
            const created = await createResourceNeed({
              ...input,
              organisation,
              uid: fbUser.uid,
            });
            setNeeds((prev) => [created, ...prev]);
            showToast("Resource need posted");
          }}
        />
      )}

      {effectiveRoute === "matches" && (
        <MatchesCloudView
          matches={matches}
          onSelectResource={selectResource}
          onCreateRequestClick={() => navigate(fbUser ? "create-request" : "auth")}
        />
      )}

      {effectiveRoute === "requests" && (
        <RequestsCloudView
          requests={requests}
          organisation={organisation}
          onSelectResource={selectResource}
          onAction={async (req, status) => {
            const trf = await updateRequestStatus(req, status);
            setRequests((prev) => prev.map((r) => (r.id === req.id ? { ...r, status } : r)));
            if (trf) setTransfers((prev) => [trf, ...prev]);
            showToast(status === "approved" ? "Request approved & transfer created" : `Request ${status}`);
          }}
        />
      )}

      {effectiveRoute === "transfers" && (
        <TransfersCloudView
          transfers={transfers}
          onSelectResource={selectResource}
          onAdvanceStatus={async (trf: TransferRecord, next: TransferStatus) => {
            await updateTransferStatus(trf.id, next);
            setTransfers((prev) => prev.map((t) => (t.id === trf.id ? { ...t, status: next } : t)));
            showToast(`Transfer marked ${next}`);
          }}
        />
      )}

      {effectiveRoute === "impact" && (
        <ImpactCloudView
          resources={resources}
          organisations={organisations}
          transfers={transfers}
        />
      )}

      {effectiveRoute === "profile" && profile && organisation && fbUser && (
        <ProfileCloudView
          profile={profile}
          privateInfo={privateInfo}
          organisation={organisation}
          savedResources={savedResources}
          onSelectResource={selectResource}
          onSaveOrg={async (updates) => {
            await updateOrganisationProfile(organisation.id, updates);
            setOrganisation((prev) => (prev ? { ...prev, ...updates } : prev));
            showToast("Organisation updated");
          }}
          onSavePrefs={async (phone, emailNotifications, role: UserRole) => {
            await Promise.all([
              updateUserPrivatePrefs(fbUser.uid, { phone, emailNotifications }),
              updateUserRole(fbUser.uid, role),
            ]);
            setProfile((prev) => (prev ? { ...prev, role } : prev));
            setPrivateInfo((prev) =>
              prev ? { ...prev, phone, emailNotifications } : { email: fbUser.email || "", phone, emailNotifications, updatedAt: new Date().toISOString() }
            );
            showToast("Preferences saved");
          }}
          onSignOut={async () => {
            await signOut(auth);
            navigate("landing");
            showToast("Signed out");
          }}
        />
      )}

      {effectiveRoute === "admin" && isAdmin && fbUser && (
        <AdminView
          organisations={organisations}
          resources={resources}
          reports={reports}
          transfers={transfers}
          onVerifyOrg={async (orgId, status: VerificationStatus) => {
            await adminVerifyOrganisation(orgId, status);
            setOrganisations((prev) => prev.map((o) => (o.id === orgId ? { ...o, verificationStatus: status } : o)));
            showToast(`Organisation marked ${status}`);
          }}
          onModerateResource={async (resourceId, status) => {
            await adminSetResourceStatus(resourceId, status);
            setResources((prev) => prev.map((r) => (r.id === resourceId ? { ...r, status } : r)));
            showToast(`Listing set to ${status}`);
          }}
          onSeedSampleData={async () => {
            const count = await adminSeedSampleData(fbUser.uid);
            const [dbRes, dbOrgs, dbNeeds] = await Promise.all([
              fetchPublicResources(),
              fetchPublicOrganisations(),
              fetchPublicNeeds(),
            ]);
            if (dbRes.length > 0) setResources(dbRes);
            if (dbOrgs.length > 0) setOrganisations(dbOrgs);
            if (dbNeeds.length > 0) setNeeds(dbNeeds);
            showToast(`Seeded ${count} sample records to Firestore`);
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-graphite text-soft-white dark:bg-dark-primary dark:text-dark-on-primary shadow-lg text-label-md"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ResourcifyApp />
    </ErrorBoundary>
  );
}
