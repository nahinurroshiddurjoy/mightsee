import { NextResponse } from "next/server";
import {
  CloudHikeAuthError,
  cloudHikeSignIn,
  setSessionCookie,
} from "@/lib/cloudhike-auth";
import { syncUserInDb } from "@/lib/user-service";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!password) {
      return NextResponse.json(
        { error: "Please enter your password." },
        { status: 400 }
      );
    }

    const { token, user: authUser } = await cloudHikeSignIn({ email, password });

    // Never re-grant the 100-credit signup bonus on sign-in.
    const dbUser = await syncUserInDb(authUser, { grantSignupBonus: false });

    await setSessionCookie(token);

    return NextResponse.json({ user: dbUser }, { status: 200 });
  } catch (err) {
    if (err instanceof CloudHikeAuthError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error("[auth/sign-in]", err);
    return NextResponse.json(
      { error: "Could not sign you in right now. Please try again." },
      { status: 500 }
    );
  }
}
