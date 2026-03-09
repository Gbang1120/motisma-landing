import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function checkAdmin() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const adminEmails = [process.env.ADMIN_EMAIL].filter(Boolean);
  return adminEmails.includes(user.email ?? "") || user.app_metadata?.role === "admin" || user.user_metadata?.role === "admin";
}

export async function GET(request: NextRequest) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const admin = createAdminClient();
  const url = new URL(request.url);
  const page = parseInt(url.searchParams.get("page") || "1");
  const search = url.searchParams.get("search") || "";
  const filter = url.searchParams.get("filter") || "all";
  const limit = 20;
  const offset = (page - 1) * limit;

  let query = admin
    .from("profiles")
    .select("user_id, username, display_name, avatar_url, country_code, city, elo_standard, rank_standard, total_matches, total_wins, total_losses, trust_score, is_banned, ban_reason, ban_until, created_at, last_active_at", { count: "exact" });

  if (search) {
    query = query.or(`username.ilike.%${search}%,display_name.ilike.%${search}%`);
  }
  if (filter === "banned") query = query.eq("is_banned", true);
  if (filter === "low_trust") query = query.lt("trust_score", 0.5);
  if (filter === "active") query = query.eq("is_banned", false);

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ players: data, total: count ?? 0, page, limit });
}

export async function PATCH(request: NextRequest) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const admin = createAdminClient();
  const { user_id, action, reason } = await request.json();

  if (!user_id || !action) {
    return NextResponse.json({ error: "user_id et action requis" }, { status: 400 });
  }

  if (action === "ban") {
    const { error } = await admin
      .from("profiles")
      .update({ is_banned: true, ban_reason: reason || "Banni par admin" })
      .eq("user_id", user_id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await admin.from("audit_log").insert({
      user_id,
      action: "ban_user",
      resource_type: "profile",
      resource_id: user_id,
      details: { reason },
    });
  } else if (action === "unban") {
    const { error } = await admin
      .from("profiles")
      .update({ is_banned: false, ban_reason: null, ban_until: null })
      .eq("user_id", user_id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await admin.from("audit_log").insert({
      user_id,
      action: "unban_user",
      resource_type: "profile",
      resource_id: user_id,
      details: {},
    });
  } else if (action === "reset_trust") {
    const { error } = await admin
      .from("profiles")
      .update({ trust_score: 1.0 })
      .eq("user_id", user_id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
