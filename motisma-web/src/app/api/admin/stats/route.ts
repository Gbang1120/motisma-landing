import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function isAdmin() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  const adminEmails = [process.env.ADMIN_EMAIL].filter(Boolean);
  return (
    adminEmails.includes(user.email ?? "") ||
    user.app_metadata?.role === "admin" ||
    user.user_metadata?.role === "admin"
  );
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const admin = createAdminClient();

  const [
    profilesRes,
    matchesRes,
    reportsRes,
    waitlistRes,
    bannedRes,
    disputedRes,
    recentPlayersRes,
    countriesRes,
  ] = await Promise.all([
    admin.from("profiles").select("*", { count: "exact", head: true }),
    admin.from("matches").select("*", { count: "exact", head: true }),
    admin.from("reports").select("*", { count: "exact", head: true }).eq("status", "open"),
    admin.from("waitlist").select("*", { count: "exact", head: true }),
    admin.from("profiles").select("*", { count: "exact", head: true }).eq("is_banned", true),
    admin.from("matches").select("*", { count: "exact", head: true }).eq("flagged_for_review", true),
    admin
      .from("profiles")
      .select("user_id, username, display_name, avatar_url, country_code, elo_standard, rank_standard, total_matches, trust_score, is_banned, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
    admin
      .from("profiles")
      .select("country_code"),
  ]);

  // Count by country
  const countryMap: Record<string, number> = {};
  (countriesRes.data || []).forEach((p: { country_code: string }) => {
    countryMap[p.country_code] = (countryMap[p.country_code] || 0) + 1;
  });
  const topCountries = Object.entries(countryMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([code, count]) => ({ code, count }));

  return NextResponse.json({
    totals: {
      players: profilesRes.count ?? 0,
      matches: matchesRes.count ?? 0,
      openReports: reportsRes.count ?? 0,
      waitlist: waitlistRes.count ?? 0,
      banned: bannedRes.count ?? 0,
      disputed: disputedRes.count ?? 0,
    },
    recentPlayers: recentPlayersRes.data ?? [],
    topCountries,
  });
}
