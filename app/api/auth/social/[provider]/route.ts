import { NextRequest, NextResponse } from "next/server";

const ALLOWED_PROVIDERS = new Set(["google", "github"]);

function getRequestOrigin(req: NextRequest): string {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedHost) {
    const proto = forwardedProto || "https";
    return `${proto}://${forwardedHost}`;
  }
  return req.nextUrl.origin;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const normalized = provider.toLowerCase();

  if (!ALLOWED_PROVIDERS.has(normalized)) {
    return NextResponse.json(
      { error: `Unsupported auth provider: ${provider}` },
      { status: 400 }
    );
  }

  const authUrl = process.env.AUTH_URL?.replace(/\/+$/, "");
  if (!authUrl) {
    return NextResponse.json(
      { error: "Authentication service is not configured on the server." },
      { status: 500 }
    );
  }

  const returnTo = `${getRequestOrigin(req)}/`;
  const target = `${authUrl}/social/${normalized}?to=${encodeURIComponent(returnTo)}`;

  return NextResponse.redirect(target);
}
