"use client";

import { cn } from "@/lib/utils/cn";
import { formatEloChange } from "@/lib/utils/ranks";

interface EloDisplayProps {
  elo: number;
  change?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeStyles = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-4xl",
};

export default function EloDisplay({
  elo,
  change,
  size = "md",
  className,
}: EloDisplayProps) {
  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      <span
        className={cn(
          "font-mono font-bold text-[#1A1714]",
          sizeStyles[size]
        )}
      >
        {elo}
      </span>
      {change !== undefined && change !== 0 && (
        <span
          className={cn(
            "text-sm font-semibold font-mono",
            change > 0 ? "text-green-400" : "text-red-400"
          )}
        >
          {formatEloChange(change)}
        </span>
      )}
    </div>
  );
}
