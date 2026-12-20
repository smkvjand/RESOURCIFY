import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  type User,
} from "firebase/auth";
import { Leaf, Loader2 } from "lucide-react";
import { auth, googleProvider } from "../../lib/firebase/client";
import {
  INDIAN_CITIES,
  ORG_TYPES,
  registrationSchema,
  USER_ROLES,
} from "../../lib/validation/schemas";
import { provisionUserAndOrg } from "../../lib/services/firestoreService";
import type { OrganisationRecord, UserProfileRecord, UserRole } from "../../types/domain";

interface AuthViewProps {
  firebaseUser: User | null;
  needsOnboarding: boolean;
  onAuthenticated: (profile?: UserProfileRecord, org?: OrganisationRecord) => void;
}

export function AuthView({
  firebaseUser,
  needsOnboarding,
  onAuthenticated,
}: AuthViewProps) {
  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Form fields
  const [fullName, setFullName] = useState(firebaseUser?.displayName || "");
  const [email, setEmail] = useState(firebaseUser?.email || "");
  const [password, setPassword] = useState("");
  const [orgName, setOrgName] = useState("");
  const [orgType, setOrgType] = useState<OrganisationRecord["type"]>("NGO");
  const [cityIdx, setCityIdx] = useState(0);
  const [role, setRole] = useState<UserRole>("both");

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onAuthenticated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setError(null);
    setLoading(true);
    try {
      const loc = INDIAN_CITIES[cityIdx] || INDIAN_CITIES[0];
      const nameVal = fullName.trim() || firebaseUser.displayName || "Member";
      if (!orgName.trim()) {
        throw new Error("Please enter your organisation name.");
      }
      const { profile, organisation } = await provisionUserAndOrg({
        uid: firebaseUser.uid,
        fullName: nameVal,
        email: firebaseUser.email || email,
        role,
        organisationName: orgName.trim(),
        organisationType: orgType,
        city: loc.city,
        state: loc.state,
      });
      onAuthenticated(profile, organisation);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not complete profile setup.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      if (mode === "reset") {
        await sendPasswordResetEmail(auth, email.trim());
        setNotice("Password reset email sent. Check your inbox.");
        return;
      }

      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        onAuthenticated();
        return;
      }

      const loc = INDIAN_CITIES[cityIdx] || INDIAN_CITIES[0];
      const parsed = registrationSchema.safeParse({
        fullName,
        email,
        password,
        organisationName: orgName,
        organisationType: orgType,
        city: loc.city,
        state: loc.state,
        role,
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message || "Invalid registration details.");
      }

      const cred = await createUserWithEmailAndPassword(
        auth,
        parsed.data.email,
        parsed.data.password
      );
      await sendEmailVerification(cred.user).catch(() => undefined);
      const { profile, organisation } = await provisionUserAndOrg({
        uid: cred.user.uid,
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        role: parsed.data.role,
        organisationName: parsed.data.organisationName,
        organisationType: parsed.data.organisationType,
        city: parsed.data.city,
        state: parsed.data.state,
      });
      onAuthenticated(profile, organisation);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed.";
      if (msg.includes("operation-not-allowed")) {
        setError(
          "Email/Password sign-in is not yet enabled in Firebase Console (Authentication > Sign-in method). Use Continue with Google right away, or enable Email/Password in Firebase Console."
        );
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  if (needsOnboarding && firebaseUser) {
    return (
      <main className="max-w-xl mx-auto px-gutter-md pt-10 pb-28">
        <form
          onSubmit={handleOnboardingSubmit}
          className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-7 lg:p-9 shadow-sm space-y-5"
        >
          <div className="space-y-2">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Complete your organisation profile
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Signed in as {firebaseUser.email}. New organisations start as pending verification until reviewed by an admin.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="onb-name" className="block text-label-lg">Full name</label>
            <input
              id="onb-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low px-5 py-3 text-body-md border-0 focus:ring-2 focus:ring-light-primary"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="onb-org" className="block text-label-lg">Organisation name</label>
            <input
              id="onb-org"
              required
              placeholder="e.g. Sunrise Learning Foundation"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low px-5 py-3 text-body-md border-0 focus:ring-2 focus:ring-light-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="onb-type" className="block text-label-lg">Organisation type</label>
              <select
                id="onb-type"
                value={orgType}
                onChange={(e) => setOrgType(e.target.value as OrganisationRecord["type"])}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low px-5 py-3 text-body-md border-0"
              >
                {ORG_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="onb-city" className="block text-label-lg">City / State</label>
              <select
                id="onb-city"
                value={cityIdx}
                onChange={(e) => setCityIdx(Number(e.target.value))}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low px-5 py-3 text-body-md border-0"
              >
                {INDIAN_CITIES.map((c, idx) => (
                  <option key={c.city} value={idx}>{c.city}, {c.state}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-label-lg">Primary role</span>
            <div className="flex flex-wrap gap-2">
              {USER_ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`px-4 py-2 rounded-full text-label-md capitalize cursor-pointer ${
                    role === r
                      ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                      : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant"
                  }`}
                >
                  {r === "both" ? "Provider & Seeker" : r}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-label-md text-light-error bg-light-error-container/60 px-4 py-2.5 rounded-md">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Save &amp; Continue to Dashboard</span>
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="max-w-lg mx-auto px-gutter-md pt-10 pb-28">
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-7 lg:p-9 shadow-sm space-y-6">
        <div className="space-y-2 text-center">
          <span className="w-11 h-11 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary inline-flex items-center justify-center">
            <Leaf className="w-5 h-5" />
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {mode === "login"
              ? "Welcome back"
              : mode === "register"
              ? "Join RESOURCIFY"
              : "Reset password"}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Nothing useful should go to waste.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-label-lg hover:bg-light-surface-container transition-colors cursor-pointer"
        >
          <span>Continue with Google</span>
        </button>

        <div className="flex items-center gap-3 text-label-sm text-light-on-surface-variant">
          <span className="flex-1 h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />
          <span>or use email</span>
          <span className="flex-1 h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div className="space-y-1.5">
                <label htmlFor="auth-name" className="block text-label-md">Full name</label>
                <input
                  id="auth-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low px-5 py-2.5 text-body-md border-0"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="auth-org" className="block text-label-md">Organisation name</label>
                <input
                  id="auth-org"
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low px-5 py-2.5 text-body-md border-0"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  aria-label="Organisation type"
                  value={orgType}
                  onChange={(e) => setOrgType(e.target.value as OrganisationRecord["type"])}
                  className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low px-4 py-2.5 text-body-md border-0"
                >
                  {ORG_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <select
                  aria-label="City"
                  value={cityIdx}
                  onChange={(e) => setCityIdx(Number(e.target.value))}
                  className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low px-4 py-2.5 text-body-md border-0"
                >
                  {INDIAN_CITIES.map((c, idx) => (
                    <option key={c.city} value={idx}>{c.city}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                {USER_ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`px-3.5 py-1.5 rounded-full text-label-sm capitalize cursor-pointer ${
                      role === r
                        ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                        : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant"
                    }`}
                  >
                    {r === "both" ? "Provider & Seeker" : r}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="block text-label-md">Email address</label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low px-5 py-2.5 text-body-md border-0"
            />
          </div>

          {mode !== "reset" && (
            <div className="space-y-1.5">
              <label htmlFor="auth-pass" className="block text-label-md">Password</label>
              <input
                id="auth-pass"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low px-5 py-2.5 text-body-md border-0"
              />
            </div>
          )}

          {error && (
            <p className="text-label-md text-light-error bg-light-error-container/60 px-4 py-2.5 rounded-md">
              {error}
            </p>
          )}
          {notice && (
            <p className="text-label-md text-status-success bg-light-primary-container px-4 py-2.5 rounded-md">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {mode === "login"
                ? "Sign In"
                : mode === "register"
                ? "Create Account"
                : "Send Reset Link"}
            </span>
          </button>
        </form>

        <div className="flex items-center justify-between text-label-md text-light-on-surface-variant">
          {mode === "login" ? (
            <>
              <button type="button" onClick={() => setMode("register")} className="hover:underline cursor-pointer">
                Create account
              </button>
              <button type="button" onClick={() => setMode("reset")} className="hover:underline cursor-pointer">
                Forgot password?
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setMode("login")} className="hover:underline cursor-pointer">
              Back to sign in
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
