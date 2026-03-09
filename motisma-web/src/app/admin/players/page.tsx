"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Ban, ShieldCheck, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";

interface Player {
  user_id: string;
  username: string;
  display_name: string | null;
  country_code: string;
  city: string | null;
  elo_standard: number;
  rank_standard: string;
  total_matches: number;
  total_wins: number;
  total_losses: number;
  trust_score: number;
  is_banned: boolean;
  ban_reason: string | null;
  created_at: string;
  last_active_at: string | null;
}

const FLAG_MAP: Record<string, string> = {
  FR: "\u{1F1EB}\u{1F1F7}", US: "\u{1F1FA}\u{1F1F8}", JP: "\u{1F1EF}\u{1F1F5}",
  DE: "\u{1F1E9}\u{1F1EA}", KR: "\u{1F1F0}\u{1F1F7}", ES: "\u{1F1EA}\u{1F1F8}",
  CN: "\u{1F1E8}\u{1F1F3}", CH: "\u{1F1E8}\u{1F1ED}", CA: "\u{1F1E8}\u{1F1E6}",
  GB: "\u{1F1EC}\u{1F1E7}", BR: "\u{1F1E7}\u{1F1F7}", AU: "\u{1F1E6}\u{1F1FA}",
};

export default function PlayersPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchPlayers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), filter });
    if (search) params.set("search", search);
    const res = await fetch(`/api/admin/players?${params}`);
    const data = await res.json();
    setPlayers(data.players || []);
    setTotal(data.total || 0);
    setLoading(false);
  }, [page, search, filter]);

  useEffect(() => {
    fetchPlayers();
  }, [fetchPlayers]);

  async function handleAction(userId: string, action: string, reason?: string) {
    setActionLoading(userId);
    await fetch("/api/admin/players", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, action, reason }),
    });
    await fetchPlayers();
    setActionLoading(null);
  }

  const totalPages = Math.ceil(total / 20);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Gestion des joueurs</h1>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 bg-[#1A2634] border border-[#1E2D3D] rounded-lg px-3 py-2 flex-1 max-w-sm">
          <Search size={16} className="text-[#8899A6]" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Rechercher un joueur..."
            className="bg-transparent border-none outline-none text-sm text-white w-full placeholder:text-[#8899A6]"
          />
        </div>
        {["all", "active", "banned", "low_trust"].map((f) => (
          <button
            key={f}
            onClick={() => { setFilter(f); setPage(1); }}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              filter === f
                ? "bg-[#FF6B35] text-white"
                : "bg-[#1A2634] border border-[#1E2D3D] text-[#8899A6] hover:text-white"
            }`}
          >
            {f === "all" ? "Tous" : f === "active" ? "Actifs" : f === "banned" ? "Bannis" : "Trust faible"}
          </button>
        ))}
        <span className="text-xs text-[#8899A6] ml-auto">{total} joueur{total !== 1 ? "s" : ""}</span>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1E2D3D] text-[#8899A6] text-[10px] uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Joueur</th>
                <th className="px-3 py-3 text-left">Pays</th>
                <th className="px-3 py-3 text-center">Elo</th>
                <th className="px-3 py-3 text-center">W/L</th>
                <th className="px-3 py-3 text-center">Trust</th>
                <th className="px-3 py-3 text-center">Statut</th>
                <th className="px-3 py-3 text-center">Derniere activite</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D3D]">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8} className="px-4 py-4">
                      <div className="h-4 rounded bg-[#0F1923] animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : players.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[#8899A6]">
                    Aucun joueur trouve
                  </td>
                </tr>
              ) : (
                players.map((p) => (
                  <tr key={p.user_id} className="hover:bg-[#0F1923] transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-white">{p.display_name || p.username}</p>
                      <p className="text-[10px] text-[#8899A6]">@{p.username}</p>
                    </td>
                    <td className="px-3 py-3 text-white text-xs">
                      {FLAG_MAP[p.country_code] || ""} {p.country_code}
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-[#9B7FC7]">{p.elo_standard}</td>
                    <td className="px-3 py-3 text-center font-mono text-xs">
                      <span className="text-[#6BC4A6]">{p.total_wins}</span>
                      <span className="text-[#8899A6]">/</span>
                      <span className="text-[#E76F6F]">{p.total_losses}</span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <div className="w-12 h-1.5 bg-[#0F1923] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${p.trust_score * 100}%`,
                              backgroundColor: p.trust_score >= 0.8 ? "#6BC4A6" : p.trust_score >= 0.5 ? "#F4A261" : "#E76F6F",
                            }}
                          />
                        </div>
                        <span className={`text-[10px] font-mono ${p.trust_score >= 0.8 ? "text-[#6BC4A6]" : p.trust_score >= 0.5 ? "text-[#F4A261]" : "text-[#E76F6F]"}`}>
                          {p.trust_score}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center">
                      {p.is_banned ? (
                        <span className="rounded-md bg-[#E76F6F]/10 px-2 py-0.5 text-[10px] font-bold text-[#E76F6F]">BANNI</span>
                      ) : (
                        <span className="rounded-md bg-[#6BC4A6]/10 px-2 py-0.5 text-[10px] font-bold text-[#6BC4A6]">ACTIF</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center text-[#8899A6] text-xs">
                      {p.last_active_at ? new Date(p.last_active_at).toLocaleDateString("fr-FR") : "-"}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {p.is_banned ? (
                          <button
                            onClick={() => handleAction(p.user_id, "unban")}
                            disabled={actionLoading === p.user_id}
                            className="p-1.5 rounded-lg bg-[#6BC4A6]/10 text-[#6BC4A6] hover:bg-[#6BC4A6]/20 transition-colors cursor-pointer disabled:opacity-50"
                            title="Debannir"
                          >
                            <ShieldCheck size={14} />
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              const reason = prompt("Raison du ban :");
                              if (reason) handleAction(p.user_id, "ban", reason);
                            }}
                            disabled={actionLoading === p.user_id}
                            className="p-1.5 rounded-lg bg-[#E76F6F]/10 text-[#E76F6F] hover:bg-[#E76F6F]/20 transition-colors cursor-pointer disabled:opacity-50"
                            title="Bannir"
                          >
                            <Ban size={14} />
                          </button>
                        )}
                        <button
                          onClick={() => handleAction(p.user_id, "reset_trust")}
                          disabled={actionLoading === p.user_id}
                          className="p-1.5 rounded-lg bg-[#F4A261]/10 text-[#F4A261] hover:bg-[#F4A261]/20 transition-colors cursor-pointer disabled:opacity-50"
                          title="Reset trust score"
                        >
                          <RefreshCw size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#1E2D3D]">
            <p className="text-xs text-[#8899A6]">
              Page {page} / {totalPages}
            </p>
            <div className="flex gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg bg-[#0F1923] text-[#8899A6] hover:text-white disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-1.5 rounded-lg bg-[#0F1923] text-[#8899A6] hover:text-white disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
