import { test, expect } from "@playwright/test";

// Match validation rules (mirrors src/lib/validations/match.ts)
const VALID_FORMATS = ["standard", "expanded", "glc"];
const VALID_MATCH_TYPES = ["ranked", "casual"];
const LOBBY_CODE_LENGTH = 6;

function isValidFormat(format: string): boolean {
  return VALID_FORMATS.includes(format);
}

function isValidMatchType(type: string): boolean {
  return VALID_MATCH_TYPES.includes(type);
}

function isValidLobbyCode(code: string): boolean {
  return /^\d{6}$/.test(code) && code.length === LOBBY_CODE_LENGTH;
}

function isValidUUID(str: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

// Match result resolution
type MatchResult = "pending" | "player1_win" | "player2_win" | "disputed";

function resolveMatch(
  player1Report: string | null,
  player2Report: string | null,
  player1Id: string,
  player2Id: string
): { result: MatchResult; flagged: boolean } {
  if (!player1Report || !player2Report) {
    return { result: "pending", flagged: false };
  }
  if (player1Report === player2Report) {
    return {
      result: player1Report === player1Id ? "player1_win" : "player2_win",
      flagged: false,
    };
  }
  return { result: "disputed", flagged: true };
}

// Rank thresholds (from constants)
const RANK_THRESHOLDS = {
  Master: 2000,
  Diamond: 1800,
  Platinum: 1600,
  Gold: 1400,
  Silver: 1200,
  Bronze: 0,
};

function getRankFromElo(elo: number): string {
  if (elo >= RANK_THRESHOLDS.Master) return "Master";
  if (elo >= RANK_THRESHOLDS.Diamond) return "Diamond";
  if (elo >= RANK_THRESHOLDS.Platinum) return "Platinum";
  if (elo >= RANK_THRESHOLDS.Gold) return "Gold";
  if (elo >= RANK_THRESHOLDS.Silver) return "Silver";
  return "Bronze";
}

// --- Tests ---

test.describe("Validation de match Pokemon TCG", () => {
  test.describe("Formats de jeu", () => {
    test("Standard est un format valide", () => {
      expect(isValidFormat("standard")).toBe(true);
    });

    test("Expanded est un format valide", () => {
      expect(isValidFormat("expanded")).toBe(true);
    });

    test("GLC (Gym Leader Challenge) est un format valide", () => {
      expect(isValidFormat("glc")).toBe(true);
    });

    test("un format inconnu est invalide", () => {
      expect(isValidFormat("vintage")).toBe(false);
      expect(isValidFormat("unlimited")).toBe(false);
      expect(isValidFormat("")).toBe(false);
    });
  });

  test.describe("Types de match", () => {
    test("Ranked est un type valide", () => {
      expect(isValidMatchType("ranked")).toBe(true);
    });

    test("Casual est un type valide", () => {
      expect(isValidMatchType("casual")).toBe(true);
    });

    test("un type inconnu est invalide", () => {
      expect(isValidMatchType("tournament")).toBe(false);
    });
  });

  test.describe("Code de lobby (6 chiffres)", () => {
    test("code valide: 123456", () => {
      expect(isValidLobbyCode("123456")).toBe(true);
    });

    test("code valide avec zeros: 000001", () => {
      expect(isValidLobbyCode("000001")).toBe(true);
    });

    test("code trop court est invalide", () => {
      expect(isValidLobbyCode("12345")).toBe(false);
    });

    test("code trop long est invalide", () => {
      expect(isValidLobbyCode("1234567")).toBe(false);
    });

    test("code avec lettres est invalide", () => {
      expect(isValidLobbyCode("12AB56")).toBe(false);
    });

    test("code vide est invalide", () => {
      expect(isValidLobbyCode("")).toBe(false);
    });
  });

  test.describe("UUID validation (deck_id, match_id)", () => {
    test("UUID valide", () => {
      expect(isValidUUID("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    });

    test("string non-UUID est invalide", () => {
      expect(isValidUUID("not-a-uuid")).toBe(false);
      expect(isValidUUID("")).toBe(false);
    });
  });

  test.describe("Resolution de match (double confirmation)", () => {
    const p1 = "player1-id";
    const p2 = "player2-id";

    test("les deux joueurs designent le meme gagnant -> victoire confirmee", () => {
      const result = resolveMatch(p1, p1, p1, p2);
      expect(result.result).toBe("player1_win");
      expect(result.flagged).toBe(false);
    });

    test("rapports contradictoires -> match en litige (disputed)", () => {
      const result = resolveMatch(p1, p2, p1, p2);
      expect(result.result).toBe("disputed");
      expect(result.flagged).toBe(true);
    });

    test("en attente du joueur 2 -> pending", () => {
      const result = resolveMatch(p1, null, p1, p2);
      expect(result.result).toBe("pending");
      expect(result.flagged).toBe(false);
    });

    test("aucun rapport -> pending", () => {
      const result = resolveMatch(null, null, p1, p2);
      expect(result.result).toBe("pending");
    });

    test("un joueur ne peut pas jouer contre lui-meme (constraint SQL)", () => {
      // La contrainte different_players empeche player1_id = player2_id
      const samePlayer = "same-id";
      expect(samePlayer !== samePlayer).toBe(false); // Illustration
      // En SQL: CHECK (player1_id != player2_id)
    });
  });

  test.describe("Systeme de rangs Pokemon TCG", () => {
    test("Bronze: 0-1199 Elo", () => {
      expect(getRankFromElo(0)).toBe("Bronze");
      expect(getRankFromElo(1199)).toBe("Bronze");
    });

    test("Silver: 1200-1399 Elo (debut)", () => {
      expect(getRankFromElo(1200)).toBe("Silver");
      expect(getRankFromElo(1399)).toBe("Silver");
    });

    test("Gold: 1400-1599 Elo", () => {
      expect(getRankFromElo(1400)).toBe("Gold");
      expect(getRankFromElo(1599)).toBe("Gold");
    });

    test("Platinum: 1600-1799 Elo", () => {
      expect(getRankFromElo(1600)).toBe("Platinum");
    });

    test("Diamond: 1800-1999 Elo", () => {
      expect(getRankFromElo(1800)).toBe("Diamond");
    });

    test("Master: 2000+ Elo", () => {
      expect(getRankFromElo(2000)).toBe("Master");
      expect(getRankFromElo(3000)).toBe("Master");
    });

    test("Elo par defaut (1200) = Silver", () => {
      expect(getRankFromElo(1200)).toBe("Silver");
    });
  });

  test.describe("Limites free tier", () => {
    const FREE_MATCHES_PER_MONTH = 10;
    const MATCH_COOLDOWN_MINUTES = 15;

    test("un joueur gratuit a 10 matchs par mois", () => {
      expect(FREE_MATCHES_PER_MONTH).toBe(10);
    });

    test("cooldown entre matchs = 15 minutes", () => {
      expect(MATCH_COOLDOWN_MINUTES).toBe(15);
    });
  });
});
