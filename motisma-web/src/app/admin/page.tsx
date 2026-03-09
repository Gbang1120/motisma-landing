"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Swords,
  ShieldAlert,
  Mail,
  Ban,
  AlertTriangle,
  TrendingUp,
  Globe,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface Stats {
  totals: {
    players: number;
    matches: number;
    openReports: number;
    waitlist: number;
    banned: number;
    disputed: number;
  };
  recentPlayers: {
    user_id: string;
    username: string;
    display_name: string | null;
    country_code: string;
    elo_standard: number;
    rank_standard: string;
    total_matches: number;
    trust_score: number;
    is_banned: boolean;
    created_at: string;
  }[];
  topCountries: { code: string; count: number }[];
}

const KPI_CARDS = [
  { key: "players", label: "Joueurs inscrits", icon: Users, color: "#6BC4A6" },
  { key: "matches", label: "Matchs joues", icon: Swords, color: "#9B7FC7" },
  { key: "openReports", label: "Signalements ouverts", icon: ShieldAlert, color: "#E76F6F" },
  { key: "waitlist", label: "Waitlist", icon: Mail, color: "#F4A261" },
  { key: "banned", label: "Joueurs bannis", icon: Ban, color: "#E76F6F" },
  { key: "disputed", label: "Matchs disputes", icon: AlertTriangle, color: "#F4A261" },
] as const;

const PIE_COLORS = ["#6BC4A6", "#9B7FC7", "#F4A261", "#E76F6F", "#5B8DEF", "#FFD93D", "#FF6B35", "#8899A6", "#C3B1E1", "#A8E6CF"];

const FLAG_MAP: Record<string, string> = {
  FR: "\u{1F1EB}\u{1F1F7}", US: "\u{1F1FA}\u{1F1F8}", JP: "\u{1F1EF}\u{1F1F5}",
  DE: "\u{1F1E9}\u{1F1EA}", KR: "\u{1F1F0}\u{1F1F7}", ES: "\u{1F1EA}\u{1F1F8}",
  CN: "\u{1F1E8}\u{1F1F3}", CH: "\u{1F1E8}\u{1F1ED}", CA: "\u{1F1E8}\u{1F1E6}",
  GB: "\u{1F1EC}\u{1F1E7}", BR: "\u{1F1E7}\u{1F1F7}", AU: "\u{1F1E6}\u{1F1FA}",
};

export default function AdminOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(async (res) => {
        if (!res.ok) throw new Error("Acces refuse");
        return res.json();
      })
      .then(setStats)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">Vue d&apos;ensemble</h1>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-[#1A2634] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="text-center py-20">
        <ShieldAlert size={48} className="text-[#E76F6F] mx-auto mb-4" />
        <p className="text-[#E76F6F] font-medium">{error || "Erreur de chargement"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Vue d&apos;ensemble</h1>
        <span className="text-xs text-[#8899A6]">
          {new Date().toLocaleDateString("fr-FR", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {KPI_CARDS.map((kpi) => (
          <div
            key={kpi.key}
            className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-5"
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${kpi.color}15` }}
              >
                <kpi.icon size={20} style={{ color: kpi.color }} />
              </div>
            </div>
            <p
              className="text-3xl font-bold font-mono"
              style={{ color: kpi.color }}
            >
              {stats.totals[kpi.key].toLocaleString("fr-FR")}
            </p>
            <p className="text-xs text-[#8899A6] mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Countries Bar Chart */}
        <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-5">
          <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Globe size={16} className="text-[#9B7FC7]" />
            Joueurs par pays
          </h2>
          {stats.topCountries.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.topCountries}>
                <XAxis
                  dataKey="code"
                  tick={{ fill: "#8899A6", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#8899A6", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F1923",
                    border: "1px solid #1E2D3D",
                    borderRadius: 8,
                    color: "#E8E8E8",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" fill="#9B7FC7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-[#8899A6] text-sm text-center py-10">
              Aucune donnee
            </p>
          )}
        </div>

        {/* Country Distribution Pie */}
        <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-5">
          <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-[#6BC4A6]" />
            Distribution geographique
          </h2>
          {stats.topCountries.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={220}>
                <PieChart>
                  <Pie
                    data={stats.topCountries}
                    dataKey="count"
                    nameKey="code"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={40}
                  >
                    {stats.topCountries.map((_, i) => (
                      <Cell
                        key={i}
                        fill={PIE_COLORS[i % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0F1923",
                      border: "1px solid #1E2D3D",
                      borderRadius: 8,
                      color: "#E8E8E8",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-1.5">
                {stats.topCountries.slice(0, 6).map((c, i) => (
                  <div
                    key={c.code}
                    className="flex items-center gap-2 text-xs"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: PIE_COLORS[i % PIE_COLORS.length],
                      }}
                    />
                    <span className="text-white">
                      {FLAG_MAP[c.code] || ""} {c.code}
                    </span>
                    <span className="text-[#8899A6] ml-auto font-mono">
                      {c.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-[#8899A6] text-sm text-center py-10">
              Aucune donnee
            </p>
          )}
        </div>
      </div>

      {/* Recent Players */}
      <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1E2D3D]">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Users size={16} className="text-[#6BC4A6]" />
            Derniers inscrits
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1E2D3D] text-[#8899A6] text-[10px] uppercase tracking-wider">
                <th className="px-5 py-3 text-left">Joueur</th>
                <th className="px-3 py-3 text-left">Pays</th>
                <th className="px-3 py-3 text-center">Elo</th>
                <th className="px-3 py-3 text-center">Matchs</th>
                <th className="px-3 py-3 text-center">Trust</th>
                <th className="px-3 py-3 text-center">Statut</th>
                <th className="px-3 py-3 text-right">Inscription</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D3D]">
              {stats.recentPlayers.map((p) => (
                <tr
                  key={p.user_id}
                  className="hover:bg-[#0F1923] transition-colors"
                >
                  <td className="px-5 py-3">
                    <div>
                      <p className="font-medium text-white">
                        {p.display_name || p.username}
                      </p>
                      <p className="text-[10px] text-[#8899A6]">
                        @{p.username}
                      </p>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-white">
                    {FLAG_MAP[p.country_code] || ""} {p.country_code}
                  </td>
                  <td className="px-3 py-3 text-center font-mono text-[#9B7FC7]">
                    {p.elo_standard}
                  </td>
                  <td className="px-3 py-3 text-center font-mono text-[#8899A6]">
                    {p.total_matches}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span
                      className={`font-mono text-xs ${
                        p.trust_score >= 0.8
                          ? "text-[#6BC4A6]"
                          : p.trust_score >= 0.5
                          ? "text-[#F4A261]"
                          : "text-[#E76F6F]"
                      }`}
                    >
                      {p.trust_score}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    {p.is_banned ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#E76F6F]/10 px-2 py-0.5 text-[10px] font-bold text-[#E76F6F]">
                        BANNI
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#6BC4A6]/10 px-2 py-0.5 text-[10px] font-bold text-[#6BC4A6]">
                        ACTIF
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right text-[#8899A6] text-xs">
                    {new Date(p.created_at).toLocaleDateString("fr-FR")}
                  </td>
                </tr>
              ))}
              {stats.recentPlayers.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-[#8899A6]"
                  >
                    Aucun joueur inscrit
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
