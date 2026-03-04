"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Skeleton from "@/components/ui/Skeleton";
import { timeAgo } from "@/lib/utils/dates";
import type { Match } from "@/types";

export default function HistoryPage() {
  const { user } = useUser();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    supabase
      .from("matches")
      .select("*")
      .or(`player1_id.eq.${user.id},player2_id.eq.${user.id}`)
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (data) setMatches(data);
        setLoading(false);
      });
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Historique des matchs</h1>

      {matches.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-[#7A7268]">Aucun match joue pour l&apos;instant.</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {matches.map((match) => {
            const isPlayer1 = match.player1_id === user?.id;
            const won = match.winner_id === user?.id;
            const eloChange = isPlayer1
              ? (match.player1_elo_after ?? 0) - (match.player1_elo_before ?? 0)
              : (match.player2_elo_after ?? 0) - (match.player2_elo_before ?? 0);

            return (
              <Link key={match.id} href={`/app/match/${match.id}/review`}>
                <Card hover className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-8 rounded-full ${
                        match.result === "pending"
                          ? "bg-yellow-400"
                          : match.result === "disputed"
                          ? "bg-orange-400"
                          : won
                          ? "bg-green-400"
                          : "bg-red-400"
                      }`}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">
                          {match.result === "pending"
                            ? "En cours"
                            : match.result === "disputed"
                            ? "Conteste"
                            : won
                            ? "Victoire"
                            : "Defaite"}
                        </p>
                        <Badge>{match.format.toUpperCase()}</Badge>
                        <Badge variant={match.match_type === "ranked" ? "info" : "default"}>
                          {match.match_type}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#B8B0A6] mt-1">
                        {timeAgo(match.created_at)}
                      </p>
                    </div>
                  </div>
                  {eloChange !== 0 && (
                    <span
                      className={`font-mono font-bold ${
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
  );
}
