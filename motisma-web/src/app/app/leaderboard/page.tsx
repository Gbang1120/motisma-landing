"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Card from "@/components/ui/Card";
import RankBadge from "@/components/app/RankBadge";
import Skeleton from "@/components/ui/Skeleton";
import type { LeaderboardEntry } from "@/types";

type Filter = "global" | "country" | "city";

export default function AppLeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [filter, setFilter] = useState<Filter>("global");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("leaderboard_standard")
      .select("*")
      .order("global_rank", { ascending: true })
      .limit(100)
      .then(({ data }) => {
        if (data) setEntries(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Classement mondial</h1>

      {/* Filters */}
      <div className="flex gap-2">
        {(["global", "country", "city"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              filter === f
                ? "bg-[#9B7FC7] text-white"
                : "bg-[#F5EDE3] text-[#7A7268] hover:text-[#1A1714]"
            }`}
          >
            {f === "global"
              ? "Mondial"
              : f === "country"
              ? "Par pays"
              : "Par ville"}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8E4DF] bg-[#F5EDE3]/50">
                <th className="px-4 py-3 text-left text-[#7A7268] font-medium">
                  #
                </th>
                <th className="px-4 py-3 text-left text-[#7A7268] font-medium">
                  Joueur
                </th>
                <th className="px-4 py-3 text-right text-[#7A7268] font-medium">
                  Elo
                </th>
                <th className="px-4 py-3 text-right text-[#7A7268] font-medium hidden sm:table-cell">
                  Matchs
                </th>
                <th className="px-4 py-3 text-right text-[#7A7268] font-medium hidden sm:table-cell">
                  Win%
                </th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? [...Array(10)].map((_, i) => (
                    <tr key={i} className="border-b border-[#E8E4DF]">
                      <td colSpan={5} className="p-3">
                        <Skeleton className="h-6" />
                      </td>
                    </tr>
                  ))
                : entries.map((entry) => {
                    const rank =
                      filter === "country"
                        ? entry.country_rank
                        : filter === "city"
                        ? entry.city_rank
                        : entry.global_rank;
                    return (
                      <tr
                        key={entry.user_id}
                        className="border-b border-[#E8E4DF] hover:bg-[#F5EDE3]/50 transition-colors"
                      >
                        <td className="px-4 py-3 font-mono font-bold text-[#7A7268]">
                          {rank}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <RankBadge elo={entry.elo} size="sm" />
                            <div>
                              <p className="font-medium">
                                {entry.display_name || entry.username}
                              </p>
                              <p className="text-xs text-[#B8B0A6]">
                                {entry.country_code}
                                {entry.city ? ` - ${entry.city}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold">
                          {entry.elo}
                        </td>
                        <td className="px-4 py-3 text-right text-[#7A7268] hidden sm:table-cell">
                          {entry.total_matches}
                        </td>
                        <td className="px-4 py-3 text-right text-[#7A7268] hidden sm:table-cell">
                          {entry.win_rate}%
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </Card>

      {entries.length === 0 && !loading && (
        <p className="text-center text-[#7A7268] py-8">
          Pas encore assez de joueurs pour le classement. Joue 5 matchs pour
          apparaitre !
        </p>
      )}
    </div>
  );
}
