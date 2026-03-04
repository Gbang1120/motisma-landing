import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const stateParam = req.nextUrl.searchParams.get("state");

  if (!code) {
    return NextResponse.redirect(new URL("/app/settings?error=twitch_denied", req.url));
  }

  let returnTo = "/app/settings";
  if (stateParam) {
    try {
      const state = JSON.parse(Buffer.from(stateParam, "base64url").toString());
      returnTo = state.returnTo || returnTo;
    } catch { /* ignore */ }
  }

  const clientId = process.env.TWITCH_CLIENT_ID!;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET!;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/twitch/callback`;

  // Exchange code for token
  const tokenRes = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL(`${returnTo}?error=twitch_token_failed`, req.url));
  }

  const tokens = await tokenRes.json();

  // Get Twitch user info
  const userRes = await fetch("https://api.twitch.tv/helix/users", {
    headers: {
      Authorization: `Bearer ${tokens.access_token}`,
      "Client-Id": clientId,
    },
  });

  if (!userRes.ok) {
    return NextResponse.redirect(new URL(`${returnTo}?error=twitch_user_failed`, req.url));
  }

  const { data: twitchUsers } = await userRes.json();
  const twitchUser = twitchUsers[0];

  // Save to Supabase
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  const { error } = await supabase.from("linked_accounts").upsert(
    {
      user_id: user.id,
      platform: "twitch",
      platform_user_id: twitchUser.id,
      platform_username: twitchUser.login,
      platform_display_name: twitchUser.display_name,
      platform_avatar_url: twitchUser.profile_image_url,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      token_expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,platform" }
  );

  if (error) {
    return NextResponse.redirect(new URL(`${returnTo}?error=twitch_save_failed`, req.url));
  }

  // Mark user as streamer
  await supabase.from("profiles").update({ is_streamer: true }).eq("user_id", user.id);

  return NextResponse.redirect(new URL(`${returnTo}?success=twitch_connected`, req.url));
}
