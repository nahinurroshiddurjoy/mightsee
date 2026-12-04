import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "mightsee_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
const AUTH_FETCH_TIMEOUT_MS = 10_000;

export type CloudHikeAuthUser = {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
};

export class CloudHikeAuthError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status = 400, code?: string) {
    super(message);
    this.name = "CloudHikeAuthError";
    this.status = status;
    this.code = code;
  }
}

function getAuthConfig() {
  const url = process.env.AUTH_URL?.replace(/\/+$/, "");
  const publishableKey = process.env.AUTH_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    throw new CloudHikeAuthError(
      "Authentication service is not configured on the server.",
      500,
      "AUTH_NOT_CONFIGURED"
    );
  }
  return { url, publishableKey };
}

async function parseError(res: Response): Promise<CloudHikeAuthError> {
  let message = "Authentication failed. Please try again.";
  let code: string | undefined;
  try {
    const data = await res.json();
    if (typeof data?.message === "string" && data.message.trim()) {
      message = data.message;
    } else if (typeof data?.error === "string" && data.error.trim()) {
      message = data.error;
    }
    if (typeof data?.code === "string") code = data.code;
  } catch {
    // ignore non-JSON error body
  }
  return new CloudHikeAuthError(message, res.status || 400, code);
}

export async function cloudHikeSignUp(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: CloudHikeAuthUser }> {
  const { url, publishableKey } = getAuthConfig();
  const res = await fetch(`${url}/sign-up/email`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": publishableKey,
    },
    body: JSON.stringify(input),
    cache: "no-store",
    signal: AbortSignal.timeout(AUTH_FETCH_TIMEOUT_MS),
  });

  if (!res.ok) throw await parseError(res);

  const data = await res.json();
  if (!data?.token || !data?.user?.id) {
    throw new CloudHikeAuthError("Unexpected response from auth service.", 502);
  }
  return { token: data.token, user: data.user };
}

export async function cloudHikeSignIn(input: {
  email: string;
  password: string;
}): Promise<{ token: string; user: CloudHikeAuthUser }> {
  const { url, publishableKey } = getAuthConfig();
  const res = await fetch(`${url}/sign-in/email`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": publishableKey,
    },
    body: JSON.stringify(input),
    cache: "no-store",
    signal: AbortSignal.timeout(AUTH_FETCH_TIMEOUT_MS),
  });

  if (!res.ok) throw await parseError(res);

  const data = await res.json();
  if (!data?.token || !data?.user?.id) {
    throw new CloudHikeAuthError("Unexpected response from auth service.", 502);
  }
  return { token: data.token, user: data.user };
}

export async function cloudHikeGetSession(token: string): Promise<CloudHikeAuthUser | null> {
  const { url, publishableKey } = getAuthConfig();
  const res = await fetch(`${url}/get-session`, {
    method: "GET",
    headers: {
      "x-api-key": publishableKey,
      authorization: `Bearer ${token}`,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(AUTH_FETCH_TIMEOUT_MS),
  });

  if (!res.ok) return null;

  const data = await res.json();
  if (!data) return null;

  const user = data.user ?? (typeof data.id === "string" && typeof data.email === "string" ? data : null);
  return user?.id ? user : null;
}

export async function cloudHikeSignOut(token: string): Promise<void> {
  try {
    const { url, publishableKey } = getAuthConfig();
    await fetch(`${url}/sign-out`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": publishableKey,
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({}),
      cache: "no-store",
      signal: AbortSignal.timeout(AUTH_FETCH_TIMEOUT_MS),
    });
  } catch {
    // Best-effort upstream sign-out; local cookie is always cleared.
  }
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function getSessionCookie(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}
