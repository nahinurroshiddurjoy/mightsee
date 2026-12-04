"use client";

import * as React from "react";
import { authClient, type AuthUser } from "@/lib/auth-client";

type AuthContextValue = {
  user: AuthUser | null;
  isPending: boolean;
  socialError: string | null;
  clearSocialError: () => void;
  setUser: (user: AuthUser | null) => void;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

function formatSocialError(raw: string): string {
  const cleaned = raw.replace(/_/g, " ").trim();
  if (!cleaned) return "Social sign-in was cancelled or failed. Please try again.";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/**
 * Deduplicated initial auth resolution so React StrictMode's double-mount in dev
 * does not clear `#token=...` on the first mount and race with a `getSession()`
 * call on the second mount before the callback cookie is set.
 */
let initialAuthPromise: Promise<{ user: AuthUser | null; error: string | null }> | null = null;

function resolveInitialAuth(): Promise<{ user: AuthUser | null; error: string | null }> {
  if (initialAuthPromise) return initialAuthPromise;

  initialAuthPromise = (async () => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (hash && hash.length > 1) {
      const params = new URLSearchParams(hash.slice(1));
      const token = params.get("token");
      const error = params.get("error");

      if (token || error) {
        // Immediately strip the fragment so tokens are never left in the address bar.
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search
        );

        if (token) {
          const res = await authClient.completeSocialSignIn(token);
          return { user: res.user, error: res.error };
        }

        if (error) {
          const user = await authClient.getSession();
          return { user, error: formatSocialError(error) };
        }
      }
    }

    const user = await authClient.getSession();
    return { user, error: null };
  })();

  return initialAuthPromise;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isPending, setIsPending] = React.useState(true);
  const [socialError, setSocialError] = React.useState<string | null>(null);

  const clearSocialError = React.useCallback(() => setSocialError(null), []);

  const refresh = React.useCallback(async () => {
    const current = await authClient.getSession();
    setUser(current);
    setIsPending(false);
  }, []);

  React.useEffect(() => {
    let active = true;
    resolveInitialAuth().then(({ user: resolvedUser, error }) => {
      if (!active) return;
      setUser(resolvedUser);
      if (error) setSocialError(error);
      setIsPending(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const signOut = React.useCallback(async () => {
    await authClient.signOut();
    setUser(null);
  }, []);

  const value = React.useMemo(
    () => ({
      user,
      isPending,
      socialError,
      clearSocialError,
      setUser,
      refresh,
      signOut,
    }),
    [user, isPending, socialError, clearSocialError, refresh, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
