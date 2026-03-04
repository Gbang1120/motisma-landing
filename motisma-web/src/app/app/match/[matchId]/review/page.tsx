"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import RankBadge from "@/components/app/RankBadge";
import EloDisplay from "@/components/app/EloDisplay";
import { ArrowLeft, Trophy, TrendingDown } from "lucide-react";
import type { Match, Profile } from "@/types";

export default function MatchReviewPage() {
  const params = useParams();
  const matchId = params.matchId as string;
  const { user } = useUser();
  const [match, setMatch] = useState<Match | null>(null);
  const [player1, setPlayer1] = useState<Profile | null>(null);
  const [player2, setPlayer2] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();

    async function load() {
      const { data: matchData } = await supabase
        .from("matches")
        .select("*")
        .eq("id", matchId)
        .single();

      if (matchData) {
        setMatch(matchData);

        const [p1, p2] = await Promise.all([
          supabase
            .from("profiles")
            .select("*")
            .eq("user_id", matchData.player1_id)
            .single(),
          supabase
            .from("profiles")
            .select("*")
            .eq("user_id", matchData.player2_id)
            .single(),
        ]);

        if (p1.data) setPlayer1(p1.data);
        if (p2.data) setPlayer2(p2.data);
      }
      setLoading(false);
    }

    load();
  }, [user, matchId]);

  if (loading) return <div className="text-[#7A7268]">Chargement...</div>;
  if (!match || !user) return <div>Match introuvable</div>;

  const won = match.winner_id === user.id;
  const isPlayer1 = match.player1_id === user.id;
  const myEloBefore = isPlayer1
    ? match.player1_elo_before
    : match.player2_elo_before;
  const myEloAfter = isPlayer1
    ? match.player1_elo_after
    : match.player2_elo_after;
  const eloChange =
    myEloAfter && myEloBefore ? myEloAfter - myEloBefore : 0;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/app/history">
          <Button variant="ghost" size="sm">
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">Recap du match</h1>
      </div>

      {/* Result banner */}
      <Card
        className={`p-8 text-center ${
          match.result === "disputed"
            ? "border-yellow-500/30"
            : won
            ? "border-green-500/30"
            : "border-red-500/30"
        }`}
      >
        {match.result === "disputed" ? (
          <Badge variant="warning" className="mb-3">
            Conteste
          </Badge>
        ) : (
          <div className="mb-4">
            {won ? (
              <Trophy size={48} className="mx-auto text-[#FFD700]" />
            ) : (
              <TrendingDown size={48} className="mx-auto text-red-400" />
            )}
          </div>
        )}

        <h2 className="text-3xl font-bold mb-2">
          {match.result === "disputed"
            ? "Match conteste"
            : won
            ? "Victoire !"
            : "Defaite"}
        </h2>

        {eloChange !== 0 && (
          <EloDisplay
            elo={myEloAfter || 0}
            change={eloChange}
            size="lg"
            className="justify-center"
          />
        )}
      </Card>

      {/* Players */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { profile: player1, elo_before: match.player1_elo_before, elo_after: match.player1_elo_after, isWinner: match.winner_id === match.player1_id },
          { profile: player2, elo_before: match.player2_elo_before, elo_after: match.player2_elo_after, isWinner: match.winner_id === match.player2_id },
        ].map((p, i) =>
          p.profile ? (
            <Card key={i} className={`p-4 text-center ${p.isWinner ? "border-[#FFD700]/30" : ""}`}>
              <RankBadge elo={p.elo_after || p.profile.elo_standard} size="md" className="justify-center mb-2" />
              <p className="font-bold">{p.profile.username}</p>
              {p.elo_before && p.elo_after && (
                <p className="text-sm font-mono text-[#7A7268]">
                  {p.elo_before} → {p.elo_after}
                </p>
              )}
              {p.isWinner && (
                <Badge variant="success" className="mt-2">
                  Gagnant
                </Badge>
              )}
            </Card>
          ) : null
        )}
      </div>

      {/* Match info */}
      <Card className="p-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-[#7A7268]">Format</p>
            <p className="font-medium uppercase">{match.format}</p>
          </div>
          <div>
            <p className="text-[#7A7268]">Type</p>
            <p className="font-medium">{match.match_type}</p>
          </div>
          <div>
            <p className="text-[#7A7268]">Elo change</p>
            <p className={`font-mono font-bold ${eloChange >= 0 ? "text-green-400" : "text-red-400"}`}>
              {eloChange > 0 ? `+${eloChange}` : eloChange}
            </p>
          </div>
          <div>
            <p className="text-[#7A7268]">Date</p>
            <p className="font-medium">
              {match.ended_at
                ? new Date(match.ended_at).toLocaleDateString("fr-FR")
                : "—"}
            </p>
          </div>
        </div>
      </Card>

      <div className="flex gap-3 justify-center">
        <Link href="/app/match/new">
          <Button>Nouveau match</Button>
        </Link>
        <Link href="/app">
          <Button variant="secondary">Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
