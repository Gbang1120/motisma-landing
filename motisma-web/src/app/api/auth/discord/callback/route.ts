import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const stateParam = req.nextUrl.searchParams.get("state");

  if (!code) {
    return NextResponse.redirect(new URL("/app/settings?error=discord_denied", req.url));
  }

  let returnTo = "/app/settings";
  if (stateParam) {
    try {
      const state = JSON.parse(Buffer.from(stateParam, "base64url").toString());
      returnTo = state.returnTo || returnTo;
    } catch { /* ignore */ }
  }

  const clientId = process.env.DISCORD_CLIENT_ID!;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET!;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/discord/callback`;

  // Exchange code for token
  const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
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
    return NextResponse.redirect(new URL(`${returnTo}?error=discord_token_failed`, req.url));
  }

  const tokens = await tokenRes.json();

  // Get Discord user info
  const userRes = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });

  if (!userRes.ok) {
    return NextResponse.redirect(new URL(`${returnTo}?error=discord_user_failed`, req.url));
  }

  const discordUser = await userRes.json();

  // Save to Supabase
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  const avatarUrl = discordUser.avatar
    ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
    : null;

  const { error } = await supabase.from("linked_accounts").upsert(
    {
      user_id: user.id,
      platform: "discord",
      platform_user_id: discordUser.id,
      platform_username: discordUser.username,
      platform_display_name: discordUser.global_name || discordUser.username,
      platform_avatar_url: avatarUrl,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      token_expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,platform" }
  );

  if (error) {
    return NextResponse.redirect(new URL(`${returnTo}?error=discord_save_failed`, req.url));
  }

  return NextResponse.redirect(new URL(`${returnTo}?success=discord_connected`, req.url));
}
