import type { GameFormat } from "@/lib/constants";

export const FORMAT_LABELS: Record<GameFormat, string> = {
  standard: "Standard",
  expanded: "Expanded",
  glc: "GLC",
};

export const FORMAT_DESCRIPTIONS: Record<GameFormat, string> = {
  standard:
    "Format officiel avec les dernières extensions. Rotation annuelle.",
  expanded:
    "Toutes les cartes depuis Black & White. Plus de stratégies disponibles.",
  glc: "Gym Leader Challenge — 1 seul exemplaire de chaque carte, pas d'EX/GX/V.",
};

export function formatLabel(format: GameFormat): string {
  return FORMAT_LABELS[format] || format;
}
