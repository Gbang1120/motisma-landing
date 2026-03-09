import { test, expect } from "@playwright/test";

test.describe("Multi-langue - 7 langues supportees", () => {
  test.beforeEach(async ({ page }) => {
    // Clear locale storage to start fresh
    await page.goto("/");
    await page.evaluate(() => localStorage.removeItem("motisma-locale"));
    await page.reload();
  });

  test("le sélecteur de langue est visible dans le header", async ({ page }) => {
    const globeButton = page.locator("header button").filter({ has: page.locator("svg") });
    // The globe/language button should be in the header
    await expect(globeButton.first()).toBeVisible();
  });

  test("le dropdown affiche les 7 langues au clic", async ({ page }) => {
    // Click the globe button to open language dropdown
    const langButton = page.getByLabel("Change language");
    await langButton.click();

    // All 7 languages should be visible
    await expect(page.getByText("Francais")).toBeVisible();
    await expect(page.getByText("English")).toBeVisible();
    await expect(page.getByText("Espanol")).toBeVisible();
    await expect(page.getByText("Deutsch")).toBeVisible();
    await expect(page.getByText("日本語")).toBeVisible();
    await expect(page.getByText("한국어")).toBeVisible();
    await expect(page.getByText("中文")).toBeVisible();
  });

  test("changer en anglais traduit la navigation", async ({ page }) => {
    const langButton = page.getByLabel("Change language");
    await langButton.click();
    await page.getByText("English").click();

    // Wait for re-render
    await page.waitForTimeout(500);

    // Nav should show English labels
    await expect(page.getByText("Leaderboard").first()).toBeVisible();
    await expect(page.getByText("Blog").first()).toBeVisible();
  });

  test("changer en japonais traduit la navigation", async ({ page }) => {
    const langButton = page.getByLabel("Change language");
    await langButton.click();
    await page.getByText("日本語").click();

    await page.waitForTimeout(500);

    // Nav should show Japanese labels
    await expect(page.getByText("ランキング").first()).toBeVisible();
    await expect(page.getByText("ブログ").first()).toBeVisible();
  });

  test("changer en chinois traduit la navigation", async ({ page }) => {
    const langButton = page.getByLabel("Change language");
    await langButton.click();
    await page.getByText("中文").click();

    await page.waitForTimeout(500);

    await expect(page.getByText("排行榜").first()).toBeVisible();
    await expect(page.getByText("博客").first()).toBeVisible();
  });

  test("changer en coréen traduit la navigation", async ({ page }) => {
    const langButton = page.getByLabel("Change language");
    await langButton.click();
    await page.getByText("한국어").click();

    await page.waitForTimeout(500);

    await expect(page.getByText("랭킹").first()).toBeVisible();
    await expect(page.getByText("블로그").first()).toBeVisible();
  });

  test("changer en espagnol traduit la navigation", async ({ page }) => {
    const langButton = page.getByLabel("Change language");
    await langButton.click();
    await page.getByText("Espanol").click();

    await page.waitForTimeout(500);

    await expect(page.getByText("Ranking").first()).toBeVisible();
  });

  test("changer en allemand traduit la navigation", async ({ page }) => {
    const langButton = page.getByLabel("Change language");
    await langButton.click();
    await page.getByText("Deutsch").click();

    await page.waitForTimeout(500);

    await expect(page.getByText("Rangliste").first()).toBeVisible();
  });

  test("la langue est persistee en localStorage", async ({ page }) => {
    const langButton = page.getByLabel("Change language");
    await langButton.click();
    await page.getByText("English").click();

    await page.waitForTimeout(500);

    // Check localStorage
    const locale = await page.evaluate(() => localStorage.getItem("motisma-locale"));
    expect(locale).toBe("en");

    // Reload and verify persistence
    await page.reload();
    await page.waitForTimeout(1000);
    await expect(page.getByText("Leaderboard").first()).toBeVisible();
  });

  test("revenir au francais fonctionne", async ({ page }) => {
    // Switch to English first
    const langButton = page.getByLabel("Change language");
    await langButton.click();
    await page.getByText("English").click();
    await page.waitForTimeout(500);

    // Switch back to French
    await page.getByLabel("Change language").click();
    await page.getByText("Francais").click();
    await page.waitForTimeout(500);

    await expect(page.getByText("Classement").first()).toBeVisible();
  });
});

