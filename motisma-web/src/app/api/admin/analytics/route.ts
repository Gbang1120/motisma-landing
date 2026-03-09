import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function checkAdmin() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const adminEmails = [process.env.ADMIN_EMAIL].filter(Boolean);
  return adminEmails.includes(user.email ?? "") || user.app_metadata?.role === "admin" || user.user_metadata?.role === "admin";
}

export async function GET() {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const admin = createAdminClient();

  const [profilesRes, matchesRes, topPlayersRes] = await Promise.all([
    admin.from("profiles").select("country_code, elo_standard, rank_standard, total_matches, total_wins, created_at"),
    admin.from("matches").select("format, created_at"),
    admin
      .from("profiles")
      .select("username, display_name, country_code, elo_standard, total_matches, total_wins")
      .eq("is_banned", false)
      .gte("total_matches", 1)
      .order("elo_standard", { ascending: false })
      .limit(10),
  ]);

  const profiles = profilesRes.data || [];
  const matches = matchesRes.data || [];

  // Players by country
  const countryMap: Record<string, number> = {};
  profiles.forEach((p) => {
    countryMap[p.country_code] = (countryMap[p.country_code] || 0) + 1;
  });
  const playersByCountry = Object.entries(countryMap)
    .sort(([, a], [, b]) => b - a)
    .map(([code, count]) => ({ code, count }));

  // Players by rank
  const rankMap: Record<string, number> = {};
  profiles.forEach((p) => {
    rankMap[p.rank_standard] = (rankMap[p.rank_standard] || 0) + 1;
  });
  const rankOrder = ["Master", "Diamond", "Platinum", "Gold", "Silver", "Bronze"];
  const playersByRank = rankOrder
    .filter((r) => rankMap[r])
    .map((rank) => ({ rank, count: rankMap[rank] }));

  // Matches by format
  const formatMap: Record<string, number> = {};
  matches.forEach((m) => {
    formatMap[m.format || "standard"] = (formatMap[m.format || "standard"] || 0) + 1;
  });
  const matchesByFormat = Object.entries(formatMap).map(([format, count]) => ({ format, count }));

  // Registration trend (last 12 months)
  const monthMap: Record<string, number> = {};
  profiles.forEach((p) => {
    const month = p.created_at?.slice(0, 7);
    if (month) monthMap[month] = (monthMap[month] || 0) + 1;
  });
  const registrationTrend = Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([month, count]) => ({ month, count }));

  // Global stats
  const totalPlayers = profiles.length;
  const avgElo = totalPlayers > 0 ? profiles.reduce((a, p) => a + p.elo_standard, 0) / totalPlayers : 1200;
  const avgMatches = totalPlayers > 0 ? profiles.reduce((a, p) => a + p.total_matches, 0) / totalPlayers : 0;
  const playersWithMatches = profiles.filter((p) => p.total_matches > 0);
  const avgWinRate =
    playersWithMatches.length > 0
      ? playersWithMatches.reduce((a, p) => a + (p.total_wins / p.total_matches) * 100, 0) / playersWithMatches.length
      : 0;

  return NextResponse.json({
    playersByCountry,
    playersByRank,
    matchesByFormat,
    topPlayers: topPlayersRes.data || [],
    registrationTrend,
    globalStats: {
      avgElo,
      avgMatches,
      avgWinRate,
      totalCountries: Object.keys(countryMap).length,
    },
  });
}
