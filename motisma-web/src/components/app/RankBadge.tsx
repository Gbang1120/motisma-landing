"use client";

import { cn } from "@/lib/utils/cn";
import { getRankFromElo, getRankColor, type RankName } from "@/lib/utils/ranks";

interface RankBadgeProps {
  elo?: number;
  rank?: RankName;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

const sizeMap = {
  sm: "w-6 h-6 text-[10px]",
  md: "w-10 h-10 text-xs",
  lg: "w-14 h-14 text-sm",
};

const rankIcons: Record<RankName, string> = {
  Bronze: "B",
  Silver: "S",
  Gold: "G",
  Platinum: "P",
  Diamond: "D",
  Master: "M",
};

export default function RankBadge({
  elo,
  rank: rankProp,
  size = "md",
  showLabel = false,
  className,
}: RankBadgeProps) {
  const rank = rankProp || (elo !== undefined ? getRankFromElo(elo) : "Bronze");
  const color = getRankColor(rank);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className={cn(
          "flex items-center justify-center rounded-full font-bold border-2",
          sizeMap[size],
          rank === "Master" && "animate-pulse"
        )}
        style={{
          borderColor: color,
          color: color,
          boxShadow: `0 0 ${rank === "Master" ? "12px" : rank === "Diamond" ? "8px" : "4px"} ${color}40`,
        }}
      >
        {rankIcons[rank]}
      </div>
      {showLabel && (
        <span className="text-sm font-medium" style={{ color }}>
          {rank}
        </span>
      )}
    </div>
  );
}
