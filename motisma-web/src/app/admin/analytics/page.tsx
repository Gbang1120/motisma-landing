"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Globe,
  Download,
  Users,
  Trophy,
  Swords,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface AnalyticsData {
  playersByCountry: { code: string; count: number }[];
  playersByRank: { rank: string; count: number }[];
  matchesByFormat: { format: string; count: number }[];
  topPlayers: {
    username: string;
    display_name: string | null;
    country_code: string;
    elo_standard: number;
    total_matches: number;
    total_wins: number;
  }[];
  registrationTrend: { month: string; count: number }[];
  globalStats: {
    avgElo: number;
    avgMatches: number;
    avgWinRate: number;
    totalCountries: number;
  };
}

const RANK_COLORS: Record<string, string> = {
  Master: "#FF4500",
  Diamond: "#B9F2FF",
  Platinum: "#E5E4E2",
  Gold: "#FFD700",
  Silver: "#C0C0C0",
  Bronze: "#CD7F32",
};

const PIE_COLORS = ["#FF4500", "#B9F2FF", "#E5E4E2", "#FFD700", "#C0C0C0", "#CD7F32"];

const FLAG_MAP: Record<string, string> = {
  FR: "\u{1F1EB}\u{1F1F7}", US: "\u{1F1FA}\u{1F1F8}", JP: "\u{1F1EF}\u{1F1F5}",
  DE: "\u{1F1E9}\u{1F1EA}", KR: "\u{1F1F0}\u{1F1F7}", ES: "\u{1F1EA}\u{1F1F8}",
  CN: "\u{1F1E8}\u{1F1F3}", CH: "\u{1F1E8}\u{1F1ED}", CA: "\u{1F1E8}\u{1F1E6}",
  GB: "\u{1F1EC}\u{1F1E7}", BR: "\u{1F1E7}\u{1F1F7}", AU: "\u{1F1E6}\u{1F1FA}",
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function exportPDF() {
    // Trigger server-side PDF generation
    window.open("/api/admin/export-pdf?type=analytics", "_blank");
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">Analytiques</h1>
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 rounded-xl bg-[#1A2634] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20 text-[#8899A6]">
        Erreur de chargement des analytiques
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <BarChart3 size={24} className="text-[#9B7FC7]" />
          Analytiques
        </h1>
        <button
          onClick={exportPDF}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF6B35] text-white text-sm font-medium hover:bg-[#E55A2B] transition-colors cursor-pointer"
        >
          <Download size={16} />
          Export PDF
        </button>
      </div>

      {/* Global KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Elo moyen", value: Math.round(data.globalStats.avgElo), icon: Trophy, color: "#9B7FC7" },
          { label: "Matchs/joueur", value: data.globalStats.avgMatches.toFixed(1), icon: Swords, color: "#6BC4A6" },
          { label: "Win rate moyen", value: `${data.globalStats.avgWinRate.toFixed(1)}%`, icon: BarChart3, color: "#F4A261" },
          { label: "Pays representes", value: data.globalStats.totalCountries, icon: Globe, color: "#5B8DEF" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-4">
            <kpi.icon size={18} style={{ color: kpi.color }} className="mb-2" />
            <p className="text-2xl font-bold font-mono text-white">{kpi.value}</p>
            <p className="text-[10px] text-[#8899A6] uppercase tracking-wider">{kpi.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Players by Country */}
        <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-5">
          <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Globe size={16} className="text-[#5B8DEF]" />
            Joueurs par pays
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.playersByCountry.slice(0, 10)}>
              <XAxis dataKey="code" tick={{ fill: "#8899A6", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#8899A6", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#0F1923", border: "1px solid #1E2D3D", borderRadius: 8, color: "#E8E8E8", fontSize: 12 }} />
              <Bar dataKey="count" fill="#5B8DEF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Rank Distribution */}
        <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-5">
          <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Trophy size={16} className="text-[#FFD700]" />
            Distribution des rangs
          </h2>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={220}>
              <PieChart>
                <Pie data={data.playersByRank} dataKey="count" nameKey="rank" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                  {data.playersByRank.map((entry, i) => (
                    <Cell key={i} fill={RANK_COLORS[entry.rank] || PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#0F1923", border: "1px solid #1E2D3D", borderRadius: 8, color: "#E8E8E8", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {data.playersByRank.map((r) => (
                <div key={r.rank} className="flex items-center gap-2 text-xs">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: RANK_COLORS[r.rank] || "#8899A6" }} />
                  <span className="text-white">{r.rank}</span>
                  <span className="text-[#8899A6] ml-auto font-mono">{r.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Registration Trend */}
        <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-5">
          <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Users size={16} className="text-[#6BC4A6]" />
            Inscriptions mensuelles
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data.registrationTrend}>
              <XAxis dataKey="month" tick={{ fill: "#8899A6", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#8899A6", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#0F1923", border: "1px solid #1E2D3D", borderRadius: 8, color: "#E8E8E8", fontSize: 12 }} />
              <Line type="monotone" dataKey="count" stroke="#6BC4A6" strokeWidth={2} dot={{ fill: "#6BC4A6", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Players */}
        <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-5">
          <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Trophy size={16} className="text-[#FFD700]" />
            Top 10 mondial
          </h2>
          <div className="space-y-2">
            {data.topPlayers.slice(0, 10).map((p, i) => (
              <div key={p.username} className="flex items-center gap-3 py-1.5">
                <span className="w-5 text-xs font-bold text-[#8899A6] text-right">{i + 1}</span>
                <span className="text-sm text-white flex-1">
                  {FLAG_MAP[p.country_code] || ""} {p.display_name || p.username}
                </span>
                <span className="font-mono text-xs text-[#9B7FC7]">{p.elo_standard}</span>
                <span className="text-[10px] text-[#8899A6]">{p.total_matches}m</span>
                <span className="text-[10px] text-[#6BC4A6]">
                  {p.total_matches > 0 ? ((p.total_wins / p.total_matches) * 100).toFixed(0) : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
