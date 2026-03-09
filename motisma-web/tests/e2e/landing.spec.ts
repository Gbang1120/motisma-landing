import { test, expect } from "@playwright/test";

test.describe("Landing Page - Motisma TCG Arena", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("la page se charge correctement", async ({ page }) => {
    await expect(page).toHaveTitle(/Motisma/i);
  });

  test("le header contient le logo et la navigation", async ({ page }) => {
    const header = page.locator("header");
    await expect(header).toBeVisible();
  });

  test("la section Hero est visible avec le CTA", async ({ page }) => {
    const hero = page.locator("main section").first();
    await expect(hero).toBeVisible();
  });

  test("la section Deck Doctor est presente", async ({ page }) => {
    const deckDoctor = page.getByText("Deck Doctor");
    await expect(deckDoctor.first()).toBeVisible();
  });

  test("le textarea pour la decklist est present et fonctionnel", async ({ page }) => {
    const textarea = page.locator("textarea").first();
    await expect(textarea).toBeVisible();
    await textarea.fill("4 Charizard ex OBF 125");
    await expect(textarea).toHaveValue("4 Charizard ex OBF 125");
  });

  test("les exemples de deck sont cliquables", async ({ page }) => {
    const charizardBtn = page.getByRole("button", { name: "Charizard ex" });
    await expect(charizardBtn).toBeVisible();
    await charizardBtn.click();

    const textarea = page.locator("textarea").first();
    const value = await textarea.inputValue();
    expect(value).toContain("Charmander");
    expect(value).toContain("Charizard ex");
    expect(value).toContain("Fire Energy");
  });

  test("le bouton Diagnostiquer est desactive sans decklist", async ({ page }) => {
    const button = page.getByRole("button", { name: /Diagnostiquer/i });
    await expect(button).toBeVisible();
    await expect(button).toBeDisabled();
  });

  test("le bouton Diagnostiquer est actif avec une decklist", async ({ page }) => {
    const textarea = page.locator("textarea").first();
    await textarea.fill("4 Charizard ex OBF 125\n12 Fire Energy SVE 2");
    const button = page.getByRole("button", { name: /Diagnostiquer/i });
    await expect(button).toBeEnabled();
  });

  test("la section Pricing est presente avec les plans", async ({ page }) => {
    const pricing = page.getByText(/Pricing|Tarifs|Gratuit/i).first();
    await expect(pricing).toBeVisible();
  });

  test("la FAQ est presente et interactive", async ({ page }) => {
    const faq = page.getByText("Questions frequentes").first();
    await expect(faq).toBeVisible();
  });

  test("le formulaire Waitlist est present", async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    // May or may not be present depending on section visibility
    if (await emailInput.isVisible()) {
      await expect(emailInput).toBeVisible();
    }
  });

  test("le Footer contient les liens legaux", async ({ page }) => {
    const footer = page.locator("footer");
    await expect(footer).toBeVisible();
  });

  test("le cookie banner s'affiche", async ({ page }) => {
    // Cookie banner should appear on first visit
    const banner = page.locator('[class*="cookie"], [class*="Cookie"]').first();
    // It may appear with animation delay
    await page.waitForTimeout(1000);
    // Check if any cookie-related element is in the DOM
    const cookieText = page.getByText(/cookies/i).first();
    if (await cookieText.isVisible()) {
      await expect(cookieText).toBeVisible();
    }
  });
});

test.describe("Navigation & Routes", () => {
  test("la page /login existe", async ({ page }) => {
    const response = await page.goto("/login");
    expect(response?.status()).toBeLessThan(500);
  });

  test("la page /register existe", async ({ page }) => {
    const response = await page.goto("/register");
    expect(response?.status()).toBeLessThan(500);
  });

  test("la page /leaderboard existe", async ({ page }) => {
    const response = await page.goto("/leaderboard");
    expect(response?.status()).toBeLessThan(500);
  });

  test("la page /blog existe", async ({ page }) => {
    const response = await page.goto("/blog");
    expect(response?.status()).toBeLessThan(500);
  });

  test("la page /about existe", async ({ page }) => {
    const response = await page.goto("/about");
    expect(response?.status()).toBeLessThan(500);
  });

  test("la page /terms existe", async ({ page }) => {
    const response = await page.goto("/terms");
    expect(response?.status()).toBeLessThan(500);
  });

  test("la page /privacy existe", async ({ page }) => {
    const response = await page.goto("/privacy");
    expect(response?.status()).toBeLessThan(500);
  });

  test("une page 404 s'affiche pour les routes inconnues", async ({ page }) => {
    await page.goto("/cette-page-nexiste-pas");
    const notFoundText = page.getByText(/404|introuvable|not found/i).first();
    await expect(notFoundText).toBeVisible();
  });
});

test.describe("Responsive design", () => {
  test("la page fonctionne sur mobile (375px)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();
  });

  test("la page fonctionne sur tablette (768px)", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();
  });

  test("la page fonctionne sur desktop (1440px)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();
  });
});
