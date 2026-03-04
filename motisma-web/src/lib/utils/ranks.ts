import { RANK_THRESHOLDS, RANK_COLORS } from "@/lib/constants";

export type RankName = keyof typeof RANK_THRESHOLDS;

export function getRankFromElo(elo: number): RankName {
  if (elo >= RANK_THRESHOLDS.Master) return "Master";
  if (elo >= RANK_THRESHOLDS.Diamond) return "Diamond";
  if (elo >= RANK_THRESHOLDS.Platinum) return "Platinum";
  if (elo >= RANK_THRESHOLDS.Gold) return "Gold";
  if (elo >= RANK_THRESHOLDS.Silver) return "Silver";
  return "Bronze";
}

export function getRankColor(rank: RankName): string {
  return RANK_COLORS[rank] || RANK_COLORS.Bronze;
}

export function getEloProgress(elo: number): {
  rank: RankName;
  nextRank: RankName | null;
  progress: number;
  eloToNext: number;
} {
  const rank = getRankFromElo(elo);

  if (rank === "Master") {
    return { rank, nextRank: null, progress: 100, eloToNext: 0 };
  }

  const ranks: RankName[] = [
    "Bronze",
    "Silver",
    "Gold",
    "Platinum",
    "Diamond",
    "Master",
  ];
  const currentIndex = ranks.indexOf(rank);
  const nextRank = ranks[currentIndex + 1];
  const currentThreshold = RANK_THRESHOLDS[rank];
  const nextThreshold = RANK_THRESHOLDS[nextRank];
  const range = nextThreshold - currentThreshold;
  const progress = Math.min(
    100,
    Math.round(((elo - currentThreshold) / range) * 100)
  );

  return {
    rank,
    nextRank,
    progress,
    eloToNext: nextThreshold - elo,
  };
}

export function formatEloChange(change: number): string {
  if (change > 0) return `+${change}`;
  return `${change}`;
}
