import { test, expect } from "@playwright/test";
import fs from "fs";
import path from "path";

const DICTIONARIES_DIR = path.resolve(__dirname, "../../src/lib/i18n/dictionaries");
const LOCALES = ["fr", "en", "es", "de", "ja", "ko", "zh"];
const REQUIRED_SECTIONS = [
  "meta", "nav", "hero", "problem", "solution",
  "howItWorks", "features", "ranks", "faq", "waitlist",
  "footer", "auth", "dashboard", "match", "deck",
  "leaderboard", "common"
];

function loadDict(locale: string): Record<string, any> {
  const filePath = path.join(DICTIONARIES_DIR, `${locale}.json`);
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

test.describe("Dictionnaires i18n - completude (7 langues)", () => {
  for (const locale of LOCALES) {
    test(`le fichier ${locale}.json existe et est un JSON valide`, () => {
      const dict = loadDict(locale);
      expect(dict).toBeTruthy();
      expect(typeof dict).toBe("object");
    });
  }

  for (const section of REQUIRED_SECTIONS) {
    test(`section "${section}" existe dans les 7 langues`, () => {
      for (const locale of LOCALES) {
        const dict = loadDict(locale);
        expect(dict).toHaveProperty(section);
        expect(typeof dict[section]).toBe("object");
      }
    });
  }

  test("toutes les cles de fr.json existent dans en.json", () => {
    const fr = loadDict("fr");
    const en = loadDict("en");

    for (const section of Object.keys(fr)) {
      expect(en).toHaveProperty(section);
      for (const key of Object.keys(fr[section])) {
        expect(en[section]).toHaveProperty(key);
      }
    }
  });

  test("toutes les langues ont le meme nombre de sections que fr.json", () => {
    const fr = loadDict("fr");
    const frSections = Object.keys(fr).length;

    for (const locale of LOCALES) {
      const dict = loadDict(locale);
      expect(Object.keys(dict).length).toBe(frSections);
    }
  });

  test("nav contient home, leaderboard, blog, login, register, dashboard dans toutes les langues", () => {
    const navKeys = ["home", "leaderboard", "blog", "login", "register", "dashboard"];
    for (const locale of LOCALES) {
      const dict = loadDict(locale);
      for (const key of navKeys) {
        expect(dict.nav).toHaveProperty(key);
        expect(typeof dict.nav[key]).toBe("string");
        expect(dict.nav[key].length).toBeGreaterThan(0);
      }
    }
  });

  test("les traductions ne sont pas vides", () => {
    for (const locale of LOCALES) {
      const dict = loadDict(locale);
      for (const section of Object.keys(dict)) {
        for (const key of Object.keys(dict[section])) {
          const value = dict[section][key];
          if (typeof value === "string") {
            expect(value.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });
});
