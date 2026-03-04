"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RankBadge from "@/components/app/RankBadge";
import EloDisplay from "@/components/app/EloDisplay";
import Skeleton from "@/components/ui/Skeleton";
import { Swords, Layers, Trophy, TrendingUp } from "lucide-react";
import type { Profile, Match } from "@/types";

export default function DashboardPage() {
  const { user } = useUser();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recentMatches, setRecentMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const supabase = createClient();

    async function load() {
      const [profileRes, matchesRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("*")
          .eq("user_id", user!.id)
          .single(),
        supabase
          .from("matches")
          .select("*")
          .or(`player1_id.eq.${user!.id},player2_id.eq.${user!.id}`)
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      if (profileRes.data) setProfile(profileRes.data);
      if (matchesRes.data) setRecentMatches(matchesRes.data);
      setLoading(false);
    }

    load();
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const winRate =
    profile.total_matches > 0
      ? Math.round((profile.total_wins / profile.total_matches) * 100)
      : 0;

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold">
          Bienvenue, {profile.display_name || profile.username}
        </h1>
        <p className="text-[#7A7268] mt-1">
          Pret pour un nouveau duel ?
        </p>
      </div>

      {/* Quick actions */}
      <div className="flex gap-3">
        <Link href="/app/match/new">
          <Button>
            <Swords size={18} />
            Creer un match
          </Button>
        </Link>
        <Link href="/app/match/join">
          <Button variant="secondary">Rejoindre un match</Button>
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-[#7A7268]">Rang</span>
            <RankBadge elo={profile.elo_standard} size="sm" />
          </div>
          <p className="text-lg font-bold">{profile.rank_standard}</p>
          <EloDisplay elo={profile.elo_standard} size="sm" />
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Swords size={16} className="text-[#7A7268]" />
            <span className="text-sm text-[#7A7268]">Matchs</span>
          </div>
          <p className="text-2xl font-bold font-mono">
            {profile.total_matches}
          </p>
          <p className="text-xs text-[#7A7268] mt-1">
            {profile.total_wins}W / {profile.total_losses}L
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={16} className="text-[#7A7268]" />
            <span className="text-sm text-[#7A7268]">Win rate</span>
          </div>
          <p className="text-2xl font-bold font-mono">{winRate}%</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={16} className="text-[#7A7268]" />
            <span className="text-sm text-[#7A7268]">Serie</span>
          </div>
          <p className="text-2xl font-bold font-mono">
            {profile.current_win_streak}
          </p>
          <p className="text-xs text-[#7A7268] mt-1">
            Record: {profile.best_win_streak}
          </p>
        </Card>
      </div>

      {/* Recent matches */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Matchs recents</h2>
          <Link
            href="/app/history"
            className="text-sm text-[#9B7FC7] hover:underline"
          >
            Voir tout
          </Link>
        </div>

        {recentMatches.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-[#7A7268]">
              Aucun match joue. Lance ta premiere partie !
            </p>
            <Link href="/app/match/new">
              <Button className="mt-4">
                <Swords size={16} />
                Creer un match
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {recentMatches.map((match) => {
              const isPlayer1 = match.player1_id === user?.id;
              const won = match.winner_id === user?.id;
              const eloChange = isPlayer1
                ? (match.player1_elo_after ?? 0) -
                  (match.player1_elo_before ?? 0)
                : (match.player2_elo_after ?? 0) -
                  (match.player2_elo_before ?? 0);

              return (
                <Link key={match.id} href={`/app/match/${match.id}/review`}>
                  <Card hover className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          match.result === "pending"
                            ? "bg-yellow-400"
                            : won
                            ? "bg-green-400"
                            : "bg-red-400"
                        }`}
                      />
                      <div>
                        <p className="text-sm font-medium">
                          {match.result === "pending"
                            ? "En cours"
                            : won
                            ? "Victoire"
                            : "Defaite"}
                        </p>
                        <p className="text-xs text-[#7A7268]">
                          {match.format} - {match.match_type}
                        </p>
                      </div>
                    </div>
                    {eloChange !== 0 && (
                      <span
                        className={`font-mono font-bold text-sm ${
                          eloChange > 0 ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {eloChange > 0 ? `+${eloChange}` : eloChange}
                      </span>
                    )}
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
