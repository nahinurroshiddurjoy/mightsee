export type AuthUser = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  credits: number;
};

type AuthResult =
  | { user: AuthUser; error: null }
  | { user: null; error: string };

async function postAuth(url: string, body: Record<string, unknown>): Promise<AuthResult> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      credentials: "same-origin",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        user: null,
        error: typeof data?.error === "string" ? data.error : "Something went wrong. Please try again.",
      };
    }
    if (!data?.user) {
      return { user: null, error: "Unexpected response from server." };
    }
    return { user: data.user as AuthUser, error: null };
  } catch {
    return { user: null, error: "Unable to reach the server. Please check your connection." };
  }
}

export const authClient = {
  async getSession(): Promise<AuthUser | null> {
    try {
      const res = await fetch("/api/auth/session", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) return null;
      const data = await res.json().catch(() => null);
      return (data?.user as AuthUser) ?? null;
    } catch {
      return null;
    }
  },

  signIn(input: { email: string; password: string }): Promise<AuthResult> {
    return postAuth("/api/auth/sign-in", input);
  },

  signUp(input: { name: string; email: string; password: string }): Promise<AuthResult> {
    return postAuth("/api/auth/sign-up", input);
  },

  getSocialSignInUrl(provider: "google" | "github"): string {
    return `/api/auth/social/${provider}`;
  },

  completeSocialSignIn(token: string): Promise<AuthResult> {
    return postAuth("/api/auth/social/callback", { token });
  },

  async signOut(): Promise<void> {
    await fetch("/api/auth/sign-out", {
      method: "POST",
      credentials: "same-origin",
    }).catch(() => {});
  },
};
