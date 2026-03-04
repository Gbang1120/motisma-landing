import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const clientId = process.env.TWITCH_CLIENT_ID;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/twitch/callback`;

  if (!clientId) {
    return NextResponse.json({ error: "Twitch not configured" }, { status: 500 });
  }

  // Store return path in state
  const state = Buffer.from(JSON.stringify({
    returnTo: req.nextUrl.searchParams.get("returnTo") || "/app/settings",
  })).toString("base64url");

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "user:read:email",
    state,
  });

  return NextResponse.redirect(`https://id.twitch.tv/oauth2/authorize?${params}`);
}
