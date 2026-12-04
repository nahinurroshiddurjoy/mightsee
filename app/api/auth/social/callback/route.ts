import { NextResponse } from "next/server";
import {
  cloudHikeGetSession,
  setSessionCookie,
} from "@/lib/cloudhike-auth";
import { syncUserInDb } from "@/lib/user-service";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const token = typeof body?.token === "string" ? body.token.trim() : "";

    if (!token) {
      return NextResponse.json(
        { error: "Missing authentication token." },
        { status: 400 }
      );
    }

    const authUser = await cloudHikeGetSession(token);
    if (!authUser) {
      return NextResponse.json(
        { error: "Invalid or expired sign-in session. Please try again." },
        { status: 401 }
      );
    }

    // Grants 100 free credits only once per new user (enforced by partial unique index).
    const dbUser = await syncUserInDb(authUser, { grantSignupBonus: true });
    await setSessionCookie(token);

    return NextResponse.json({ user: dbUser }, { status: 200 });
  } catch (err) {
    console.error("[auth/social/callback]", err);
    return NextResponse.json(
      { error: "Could not complete social sign-in. Please try again." },
      { status: 500 }
    );
  }
}
