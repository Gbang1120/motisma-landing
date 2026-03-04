import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const stateParam = req.nextUrl.searchParams.get("state");

  if (!code) {
    return NextResponse.redirect(new URL("/app/settings?error=kick_denied", req.url));
  }

  let returnTo = "/app/settings";
  if (stateParam) {
    try {
      const state = JSON.parse(Buffer.from(stateParam, "base64url").toString());
      returnTo = state.returnTo || returnTo;
    } catch { /* ignore */ }
  }

  const clientId = process.env.KICK_CLIENT_ID!;
  const clientSecret = process.env.KICK_CLIENT_SECRET!;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/kick/callback`;

  // Exchange code for token
  const tokenRes = await fetch("https://kick.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL(`${returnTo}?error=kick_token_failed`, req.url));
  }

  const tokens = await tokenRes.json();

  // Get Kick user info
  const userRes = await fetch("https://kick.com/api/v1/user", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });

  if (!userRes.ok) {
    return NextResponse.redirect(new URL(`${returnTo}?error=kick_user_failed`, req.url));
  }

  const kickUser = await userRes.json();

  // Save to Supabase
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  const { error } = await supabase.from("linked_accounts").upsert(
    {
      user_id: user.id,
      platform: "kick",
      platform_user_id: String(kickUser.id),
      platform_username: kickUser.username,
      platform_display_name: kickUser.username,
      platform_avatar_url: kickUser.profile_pic || null,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token || null,
      token_expires_at: tokens.expires_in
        ? new Date(Date.now() + tokens.expires_in * 1000).toISOString()
        : null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,platform" }
  );

  if (error) {
    return NextResponse.redirect(new URL(`${returnTo}?error=kick_save_failed`, req.url));
  }

  await supabase.from("profiles").update({ is_streamer: true }).eq("user_id", user.id);

  return NextResponse.redirect(new URL(`${returnTo}?success=kick_connected`, req.url));
}
