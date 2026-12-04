import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  cloudHikeGetSession,
  getSessionCookie,
} from "@/lib/cloudhike-auth";
import { syncUserInDb } from "@/lib/user-service";

export async function GET() {
  try {
    const token = await getSessionCookie();
    if (!token) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const authUser = await cloudHikeGetSession(token);
    if (!authUser) {
      await clearSessionCookie();
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const dbUser = await syncUserInDb(authUser, { grantSignupBonus: false });
    return NextResponse.json({ user: dbUser }, { status: 200 });
  } catch (err) {
    console.error("[auth/session]", err);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
