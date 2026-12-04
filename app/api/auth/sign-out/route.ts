import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  cloudHikeSignOut,
  getSessionCookie,
} from "@/lib/cloudhike-auth";

export async function POST() {
  try {
    const token = await getSessionCookie();
    if (token) {
      await cloudHikeSignOut(token);
    }
    await clearSessionCookie();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("[auth/sign-out]", err);
    await clearSessionCookie();
    return NextResponse.json({ ok: true }, { status: 200 });
  }
}
