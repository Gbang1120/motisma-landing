"use client";

import { useState, useEffect, useCallback } from "react";
import { type Locale, defaultLocale, isValidLocale } from "./config";

const LOCALE_KEY = "motisma-locale";

function getStoredLocale(): Locale {
  if (typeof window === "undefined") return defaultLocale;
  const stored = localStorage.getItem(LOCALE_KEY);
  if (stored && isValidLocale(stored)) return stored;

  // Detect browser language
  const browserLang = navigator.language.split("-")[0];
  if (isValidLocale(browserLang)) return browserLang;

  return defaultLocale;
}

export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);
  const [dictionary, setDictionary] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDictionary = useCallback(async (loc: Locale) => {
    setLoading(true);
    const dict = await import(`./dictionaries/${loc}.json`).then((m) => m.default);
    setDictionary(dict);
    setLoading(false);
  }, []);

  useEffect(() => {
    const stored = getStoredLocale();
    setLocaleState(stored);
    loadDictionary(stored);
  }, [loadDictionary]);

  const setLocale = useCallback(
    (newLocale: Locale) => {
      localStorage.setItem(LOCALE_KEY, newLocale);
      setLocaleState(newLocale);
      loadDictionary(newLocale);
      document.documentElement.lang = newLocale;
    },
    [loadDictionary]
  );

  // Helper to get a nested translation key like "hero.title"
  function t(key: string): string {
    if (!dictionary) return key;
    const parts = key.split(".");
    let value: any = dictionary;
    for (const part of parts) {
      value = value?.[part];
    }
    return typeof value === "string" ? value : key;
  }

  return { locale, setLocale, t, dictionary, loading };
}
