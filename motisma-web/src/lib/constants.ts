// App constants
export const APP_NAME = "Motisma";
export const APP_DESCRIPTION =
  "Arbitre IA et classement mondial pour le Pokémon TCG physique.";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://motisma.gg";

// Elo constants
export const ELO_DEFAULT = 1200;
export const ELO_K_FACTOR_NEW = 40; // < 30 matches
export const ELO_K_FACTOR_NORMAL = 32;
export const ELO_K_FACTOR_MASTER = 16; // >= 2000 Elo
export const ELO_MIN = 0;

// Rank thresholds
export const RANK_THRESHOLDS = {
  Master: 2000,
  Diamond: 1800,
  Platinum: 1600,
  Gold: 1400,
  Silver: 1200,
  Bronze: 0,
} as const;

// Rank colors
export const RANK_COLORS: Record<string, string> = {
  Master: "#FF4500",
  Diamond: "#B9F2FF",
  Platinum: "#E5E4E2",
  Gold: "#FFD700",
  Silver: "#C0C0C0",
  Bronze: "#CD7F32",
};

// Game formats
export const GAME_FORMATS = ["standard", "expanded", "glc"] as const;
export type GameFormat = (typeof GAME_FORMATS)[number];

// Free tier limits
export const FREE_MATCHES_PER_MONTH = 10;
export const DECK_CARD_COUNT = 60;
export const MAX_CARD_COPIES = 4;

// Match
export const LOBBY_CODE_LENGTH = 6;
export const MATCH_COOLDOWN_MINUTES = 15;

// UI
export const LEADERBOARD_PAGE_SIZE = 50;
export const MATCH_HISTORY_PAGE_SIZE = 20;

// Design tokens
export const COLORS = {
  primary: "#9B7FC7",
  secondary: "#1B2838",
  accent: "#FFD700",
  background: "#FFF8F0",
  surface: "white",
  surfaceLight: "#F5EDE3",
  text: "#1A1714",
  textMuted: "#7A7268",
  success: "#00C853",
  error: "#FF5252",
  warning: "#FFD600",
} as const;
