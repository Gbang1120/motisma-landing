"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { motion, AnimatePresence } from "framer-motion";

interface OverlayData {
  player: {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
    elo: number;
    rank: string;
    total_matches: number;
    total_wins: number;
    win_streak: number;
  };
  current_match: {
    id: string;
    status: string;
    format: string;
    opponent: {
      username: string;
      elo: number;
      rank: string;
    };
    created_at: string;
  } | null;
  recent_matches: {
    result: "win" | "loss" | "draw";
    elo_change: number;
    opponent_username: string;
    created_at: string;
  }[] | null;
}

const rankColors: Record<string, string> = {
  Bronze: "#CD7F32",
  Silver: "#C0C0C0",
  Gold: "#FFD700",
  Platinum: "#9B7FC7",
  Diamond: "#B9F2FF",
  Master: "#F4A261",
  Legend: "#FF6B6B",
};

export default function OverlayPage() {
  const { key } = useParams<{ key: string }>();
  const [data, setData] = useState<OverlayData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!key) return;

    const supabase = createClient();

    async function fetchOverlay() {
      const { data: result, error: err } = await supabase.rpc("get_overlay_data", {
        overlay_key: key,
      });
      if (err || !result) {
        setError(true);
        return;
      }
      setData(result as unknown as OverlayData);
    }

    fetchOverlay();

    // Poll every 5s for live updates
    const interval = setInterval(fetchOverlay, 5000);
    return () => clearInterval(interval);
  }, [key]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent">
        <p className="text-white/50 text-sm">Overlay introuvable</p>
      </div>
    );
  }

  if (!data) {
    return <div className="min-h-screen bg-transparent" />;
  }

  const { player, current_match, recent_matches } = data;
  const winRate = player.total_matches > 0
    ? Math.round((player.total_wins / player.total_matches) * 100)
    : 0;
  const rankColor = rankColors[player.rank] || "#C3B1E1";

  return (
    <div className="min-h-screen bg-transparent p-4 font-sans">
      {/* Player bar — top left */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="inline-flex items-center gap-3 rounded-xl bg-[#1A1714]/85 backdrop-blur-sm border border-white/10 px-4 py-3 shadow-2xl"
      >
        {/* Avatar */}
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm"
          style={{ background: `linear-gradient(135deg, ${rankColor}, ${rankColor}88)` }}
        >
          {player.username.charAt(0).toUpperCase()}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <span className="text-white font-bold text-sm leading-tight">
            {player.display_name || player.username}
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <span
              className="text-xs font-bold px-1.5 py-0.5 rounded"
              style={{ backgroundColor: `${rankColor}30`, color: rankColor }}
            >
              {player.rank}
            </span>
            <span className="text-white/70 text-xs font-mono">{player.elo}</span>
          </div>
        </div>

        {/* Separator */}
        <div className="w-px h-8 bg-white/20 mx-1" />

        {/* Stats */}
        <div className="flex items-center gap-3">
          <div className="text-center">
            <p className="text-white font-bold text-sm font-mono">{winRate}%</p>
            <p className="text-white/40 text-[9px]">WR</p>
          </div>
          {player.win_streak > 0 && (
            <div className="text-center">
              <p className="text-[#6BC4A6] font-bold text-sm font-mono">{player.win_streak}</p>
              <p className="text-white/40 text-[9px]">Streak</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Current match — top right */}
      <AnimatePresence>
        {current_match && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed top-4 right-4 rounded-xl bg-[#1A1714]/85 backdrop-blur-sm border border-white/10 px-4 py-3 shadow-2xl"
          >
            <p className="text-[9px] text-white/40 uppercase tracking-wider mb-1">Match en cours</p>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-white font-bold text-sm">{player.username}</p>
                <p className="text-white/50 text-xs font-mono">{player.elo}</p>
              </div>
              <div className="px-2 py-1 rounded bg-[#F4A261]/20 text-[#F4A261] text-xs font-bold">
                VS
              </div>
              <div>
                <p className="text-white font-bold text-sm">{current_match.opponent.username}</p>
                <p className="text-white/50 text-xs font-mono">{current_match.opponent.elo}</p>
              </div>
            </div>
            <p className="text-white/30 text-[9px] mt-1">{current_match.format}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recent results — bottom left */}
      {recent_matches && recent_matches.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="fixed bottom-4 left-4 flex items-center gap-1.5"
        >
          {recent_matches.map((match, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold border ${
                match.result === "win"
                  ? "bg-[#6BC4A6]/20 border-[#6BC4A6]/40 text-[#6BC4A6]"
                  : match.result === "loss"
                    ? "bg-red-500/20 border-red-500/40 text-red-400"
                    : "bg-white/10 border-white/20 text-white/50"
              }`}
              title={`vs ${match.opponent_username} (${match.elo_change > 0 ? "+" : ""}${match.elo_change})`}
            >
              {match.result === "win" ? "W" : match.result === "loss" ? "L" : "D"}
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Motisma branding — bottom right */}
      <div className="fixed bottom-4 right-4 flex items-center gap-1.5 opacity-50">
        <span className="text-white/60 text-[10px] font-bold">MOTISMA</span>
        <span className="text-white/30 text-[8px]">TCG Arena</span>
      </div>
    </div>
  );
}
