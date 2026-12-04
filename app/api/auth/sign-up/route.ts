import { NextResponse } from "next/server";
import {
  CloudHikeAuthError,
  cloudHikeSignUp,
  setSessionCookie,
} from "@/lib/cloudhike-auth";
import { syncUserInDb } from "@/lib/user-service";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name (at least 2 characters)." },
        { status: 400 }
      );
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const { token, user: authUser } = await cloudHikeSignUp({
      name,
      email,
      password,
    });

    const dbUser = await syncUserInDb(
      { ...authUser, name: authUser.name || name },
      { grantSignupBonus: true }
    );

    await setSessionCookie(token);

    return NextResponse.json({ user: dbUser }, { status: 201 });
  } catch (err) {
    if (err instanceof CloudHikeAuthError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    console.error("[auth/sign-up]", err);
    return NextResponse.json(
      { error: "Could not create your account right now. Please try again." },
      { status: 500 }
    );
  }
}
