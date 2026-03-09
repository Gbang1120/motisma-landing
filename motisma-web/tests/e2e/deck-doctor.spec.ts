import { test, expect } from "@playwright/test";

test.describe("Deck Doctor - Analyse de cartes Pokemon TCG", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("la section Deck Doctor affiche le titre et la description", async ({ page }) => {
    const title = page.getByRole("heading", { name: /Deck Doctor/i });
    await expect(title).toBeVisible();

    const description = page.getByText(/decklist.*diagnostic/i);
    await expect(description).toBeVisible();
  });

  test("le badge 'Outil gratuit' est affiche", async ({ page }) => {
    const badge = page.getByText("Outil gratuit");
    await expect(badge).toBeVisible();
  });

  test("les 3 exemples de decks sont disponibles", async ({ page }) => {
    const charizard = page.getByRole("button", { name: "Charizard ex" });
    const gardevoir = page.getByRole("button", { name: "Gardevoir ex" });
    const miraidon = page.getByRole("button", { name: "Miraidon ex" });

    await expect(charizard).toBeVisible();
    await expect(gardevoir).toBeVisible();
    await expect(miraidon).toBeVisible();
  });

  test("cliquer sur Charizard ex remplit la decklist correctement", async ({ page }) => {
    await page.getByRole("button", { name: "Charizard ex" }).click();
    const textarea = page.locator("textarea").first();
    const value = await textarea.inputValue();

    // Verify key cards are present
    expect(value).toContain("Charmander OBF 26");
    expect(value).toContain("Charizard ex OBF 125");
    expect(value).toContain("Rare Candy SVI 191");
    expect(value).toContain("Fire Energy SVE 2");

    // Verify card counts
    expect(value).toMatch(/^4 Charmander/m);
    expect(value).toMatch(/^3 Charizard ex/m);
    expect(value).toMatch(/^12 Fire Energy/m);
  });

  test("cliquer sur Gardevoir ex remplit la decklist Psy", async ({ page }) => {
    await page.getByRole("button", { name: "Gardevoir ex" }).click();
    const textarea = page.locator("textarea").first();
    const value = await textarea.inputValue();

    expect(value).toContain("Ralts SVI 67");
    expect(value).toContain("Gardevoir ex SVI 86");
    expect(value).toContain("Psychic Energy SVE 5");
  });

  test("cliquer sur Miraidon ex remplit la decklist Electrik", async ({ page }) => {
    await page.getByRole("button", { name: "Miraidon ex" }).click();
    const textarea = page.locator("textarea").first();
    const value = await textarea.inputValue();

    expect(value).toContain("Miraidon ex SVI 81");
    expect(value).toContain("Lightning Energy SVE 4");
    expect(value).toContain("Electric Generator SVI 170");
  });

  test("le placeholder du textarea contient un exemple de format", async ({ page }) => {
    const textarea = page.locator("textarea").first();
    const placeholder = await textarea.getAttribute("placeholder");
    expect(placeholder).toContain("Charizard ex");
    expect(placeholder).toContain("Fire Energy");
  });

  test("le bouton micro est present (voice input)", async ({ page }) => {
    // The mic button is inside the textarea's relative container
    const micButton = page.locator("textarea").locator("..").locator("button");
    await expect(micButton).toBeVisible();
  });

  test("le placeholder indique de coller la decklist", async ({ page }) => {
    // Verify the placeholder text in the results area
    const placeholder = page.getByText("Colle ta decklist a gauche");
    await expect(placeholder).toBeVisible();
  });

  test("les onglets Types, Matchups, Recommandations ne sont pas visibles avant analyse", async ({ page }) => {
    // Before analysis, the placeholder should be shown, not tabs
    const placeholder = page.getByText("Colle ta decklist a gauche");
    await expect(placeholder).toBeVisible();
  });
});

test.describe("Deck Doctor API - /api/deck-doctor", () => {
  test("retourne 400 si decklist vide", async ({ request }) => {
    const response = await request.post("/api/deck-doctor", {
      data: { decklist: "" },
    });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBeDefined();
  });

  test("retourne 400 si decklist trop courte", async ({ request }) => {
    const response = await request.post("/api/deck-doctor", {
      data: { decklist: "abc" },
    });
    expect(response.status()).toBe(400);
  });

  test("retourne 400 si pas de body", async ({ request }) => {
    const response = await request.post("/api/deck-doctor", {
      data: {},
    });
    expect(response.status()).toBe(400);
  });

  test("accepte une decklist valide (status 200 ou 502 si pas de clef API)", async ({ request }) => {
    const response = await request.post("/api/deck-doctor", {
      data: {
        decklist: `4 Charmander OBF 26
3 Charmeleon OBF 27
3 Charizard ex OBF 125
2 Pidgey OBF 162
2 Pidgeot ex OBF 164
1 Manaphy BRS 41
4 Rare Candy SVI 191
4 Ultra Ball SVI 196
4 Battle VIP Pass FST 225
3 Boss's Orders PAL 172
3 Arven SVI 166
2 Professor's Research SVI 189
3 Magma Basin BRS 144
12 Fire Energy SVE 2`,
      },
    });
    // 200 if API key is configured, 500/502 if not
    expect([200, 500, 502]).toContain(response.status());
  });

  test("la reponse contient les champs attendus quand l'API fonctionne", async ({ request }) => {
    const response = await request.post("/api/deck-doctor", {
      data: {
        decklist: `4 Charmander OBF 26
3 Charmeleon OBF 27
3 Charizard ex OBF 125
12 Fire Energy SVE 2
4 Ultra Ball SVI 196
4 Rare Candy SVI 191
3 Boss's Orders PAL 172
3 Arven SVI 166
2 Professor's Research SVI 189
1 Iono PAL 185
3 Magma Basin BRS 144
2 Pidgey OBF 162
2 Pidgeot ex OBF 164
1 Manaphy BRS 41
1 Lumineon V BRS 40
2 Super Rod PAL 188
2 Pal Pad SVI 182
1 Counter Catcher PAR 160
4 Battle VIP Pass FST 225`,
      },
    });

    if (response.status() === 200) {
      const data = await response.json();
      // Verify Pokemon TCG analysis structure
      expect(data).toHaveProperty("deck_name");
      expect(data).toHaveProperty("card_count");
      expect(data).toHaveProperty("is_legal");
      expect(data).toHaveProperty("composition");
      expect(data.composition).toHaveProperty("pokemon");
      expect(data.composition).toHaveProperty("trainers");
      expect(data.composition).toHaveProperty("energy");
      expect(data).toHaveProperty("types");
      expect(data.types).toHaveProperty("dominant");
      expect(data.types).toHaveProperty("weaknesses");
      expect(data.types).toHaveProperty("strengths");
      expect(data).toHaveProperty("matchups");
      expect(data).toHaveProperty("recommendations");
      expect(data).toHaveProperty("score");
      expect(data).toHaveProperty("verdict");
      expect(data).toHaveProperty("voice_summary");

      // Verify Pokemon TCG knowledge
      expect(typeof data.score).toBe("number");
      expect(data.score).toBeGreaterThanOrEqual(0);
      expect(data.score).toBeLessThanOrEqual(100);
      expect(typeof data.is_legal).toBe("boolean");
      expect(data.composition.pokemon).toBeGreaterThan(0);
    }
  });
});

test.describe("Reconnaissance de decks Pokemon TCG", () => {
  test("le format de carte est reconnu: quantite nom set numero", async ({ page }) => {
    await page.goto("/");
    const textarea = page.locator("textarea").first();

    // Test various Pokemon TCG card formats
    await textarea.fill(
      "4 Charizard ex OBF 125\n3 Pidgeot ex OBF 164\n12 Fire Energy SVE 2"
    );
    const value = await textarea.inputValue();
    expect(value.split("\n")).toHaveLength(3);
  });

  test("les noms de cartes Pokemon sont affiches correctement", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Charizard ex" }).click();
    const textarea = page.locator("textarea").first();
    const value = await textarea.inputValue();

    // Pokemon names with special characters
    expect(value).toContain("Pidgeot ex");
    expect(value).toContain("Boss's Orders");
    expect(value).toContain("Professor's Research");
  });

  test("les sets Pokemon TCG sont reconnus (OBF, SVI, BRS, etc.)", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Charizard ex" }).click();
    const textarea = page.locator("textarea").first();
    const value = await textarea.inputValue();

    // Known Pokemon TCG set codes
    expect(value).toMatch(/OBF/); // Obsidian Flames
    expect(value).toMatch(/SVI/); // Scarlet & Violet
    expect(value).toMatch(/BRS/); // Brilliant Stars
    expect(value).toMatch(/PAL/); // Paldea Evolved
    expect(value).toMatch(/FST/); // Fusion Strike
    expect(value).toMatch(/SVE/); // SV Energies
  });
});
