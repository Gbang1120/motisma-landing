import {
  ELO_K_FACTOR_NEW,
  ELO_K_FACTOR_NORMAL,
  ELO_K_FACTOR_MASTER,
  ELO_MIN,
} from "@/lib/constants";

function getKFactor(elo: number, totalMatches: number): number {
  if (totalMatches < 30) return ELO_K_FACTOR_NEW;
  if (elo >= 2000) return ELO_K_FACTOR_MASTER;
  return ELO_K_FACTOR_NORMAL;
}

export function calculateExpectedScore(
  playerElo: number,
  opponentElo: number
): number {
  return 1.0 / (1.0 + Math.pow(10, (opponentElo - playerElo) / 400));
}

export function predictEloChange(
  winnerElo: number,
  loserElo: number,
  winnerMatches: number
): { winnerGain: number; loserLoss: number } {
  const expected = calculateExpectedScore(winnerElo, loserElo);
  const k = getKFactor(winnerElo, winnerMatches);
  const winnerGain = Math.round(k * (1 - expected));
  const loserLoss = Math.round(k * (0 - (1 - expected)));

  return {
    winnerGain,
    loserLoss: Math.max(loserLoss, -(loserElo - ELO_MIN)),
  };
}
