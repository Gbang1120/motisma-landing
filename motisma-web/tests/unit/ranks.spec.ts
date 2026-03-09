import { test, expect } from "@playwright/test";

// Rank system (mirrors src/lib/utils/ranks.ts)
const RANK_THRESHOLDS = {
  Master: 2000,
  Diamond: 1800,
  Platinum: 1600,
  Gold: 1400,
  Silver: 1200,
  Bronze: 0,
} as const;

const RANK_COLORS: Record<string, string> = {
  Master: "#FF4500",
  Diamond: "#B9F2FF",
  Platinum: "#E5E4E2",
  Gold: "#FFD700",
  Silver: "#C0C0C0",
  Bronze: "#CD7F32",
};

type RankName = keyof typeof RANK_THRESHOLDS;

function getRankFromElo(elo: number): RankName {
  if (elo >= RANK_THRESHOLDS.Master) return "Master";
  if (elo >= RANK_THRESHOLDS.Diamond) return "Diamond";
  if (elo >= RANK_THRESHOLDS.Platinum) return "Platinum";
  if (elo >= RANK_THRESHOLDS.Gold) return "Gold";
  if (elo >= RANK_THRESHOLDS.Silver) return "Silver";
  return "Bronze";
}

function getEloProgress(elo: number): {
  rank: RankName;
  nextRank: RankName | null;
  progress: number;
  eloToNext: number;
} {
  const rank = getRankFromElo(elo);
  if (rank === "Master") {
    return { rank, nextRank: null, progress: 100, eloToNext: 0 };
  }
  const ranks: RankName[] = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Master"];
  const currentIndex = ranks.indexOf(rank);
  const nextRank = ranks[currentIndex + 1];
  const currentThreshold = RANK_THRESHOLDS[rank];
  const nextThreshold = RANK_THRESHOLDS[nextRank];
  const range = nextThreshold - currentThreshold;
  const progress = Math.min(100, Math.round(((elo - currentThreshold) / range) * 100));
  return { rank, nextRank, progress, eloToNext: nextThreshold - elo };
}

function formatEloChange(change: number): string {
  if (change > 0) return `+${change}`;
  return `${change}`;
}

// --- Tests ---

test.describe("Systeme de rangs Pokemon TCG Arena", () => {
  test.describe("Progression de rang", () => {
    test("un joueur Silver a 1300 Elo est a 50% vers Gold", () => {
      const progress = getEloProgress(1300);
      expect(progress.rank).toBe("Silver");
      expect(progress.nextRank).toBe("Gold");
      expect(progress.progress).toBe(50);
      expect(progress.eloToNext).toBe(100);
    });

    test("un joueur Bronze a 0 Elo est a 0% de progression", () => {
      const progress = getEloProgress(0);
      expect(progress.rank).toBe("Bronze");
      expect(progress.nextRank).toBe("Silver");
      expect(progress.progress).toBe(0);
      expect(progress.eloToNext).toBe(1200);
    });

    test("un Master est a 100% sans rang suivant", () => {
      const progress = getEloProgress(2500);
      expect(progress.rank).toBe("Master");
      expect(progress.nextRank).toBeNull();
      expect(progress.progress).toBe(100);
      expect(progress.eloToNext).toBe(0);
    });

    test("juste avant le rang suivant: 1399 Elo = Silver 99%+", () => {
      const progress = getEloProgress(1399);
      expect(progress.rank).toBe("Silver");
      expect(progress.eloToNext).toBe(1);
    });

    test("au seuil exact: 1400 = Gold", () => {
      const progress = getEloProgress(1400);
      expect(progress.rank).toBe("Gold");
      expect(progress.progress).toBe(0);
    });
  });

  test.describe("Couleurs des rangs", () => {
    test("chaque rang a une couleur definie", () => {
      const ranks: RankName[] = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Master"];
      for (const rank of ranks) {
        expect(RANK_COLORS[rank]).toBeDefined();
        expect(RANK_COLORS[rank]).toMatch(/^#[0-9A-F]{6}$/i);
      }
    });

    test("Master est orange-rouge (#FF4500)", () => {
      expect(RANK_COLORS.Master).toBe("#FF4500");
    });

    test("Gold est dore (#FFD700)", () => {
      expect(RANK_COLORS.Gold).toBe("#FFD700");
    });
  });

  test.describe("Format du changement Elo", () => {
    test("gain positif affiche un +", () => {
      expect(formatEloChange(20)).toBe("+20");
    });

    test("perte negative affiche un -", () => {
      expect(formatEloChange(-15)).toBe("-15");
    });

    test("zero affiche 0", () => {
      expect(formatEloChange(0)).toBe("0");
    });
  });

  test.describe("Coherence du systeme de rangs", () => {
    test("les seuils sont strictement croissants", () => {
      const thresholds = Object.values(RANK_THRESHOLDS).sort((a, b) => a - b);
      for (let i = 1; i < thresholds.length; i++) {
        expect(thresholds[i]).toBeGreaterThan(thresholds[i - 1]);
      }
    });

    test("Bronze commence a 0", () => {
      expect(RANK_THRESHOLDS.Bronze).toBe(0);
    });

    test("tous les Elo possibles ont un rang", () => {
      // Test a range of elos
      for (let elo = 0; elo <= 3000; elo += 100) {
        const rank = getRankFromElo(elo);
        expect(rank).toBeTruthy();
        expect(["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Master"]).toContain(rank);
      }
    });
  });
});
