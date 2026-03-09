"use client";

import { useState, useRef, useEffect } from "react";
import { useTranslation } from "@/lib/i18n/LocaleContext";
import { locales, localeNames, localeFlags, type Locale } from "@/lib/i18n/config";
import { Globe } from "lucide-react";

export default function LanguageSwitcher() {
  const { locale, setLocale } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-sm text-[#7A7268] hover:text-[#1A1714] hover:bg-[#F5EDE3] transition-colors cursor-pointer"
        aria-label="Change language"
      >
        <Globe size={16} />
        <span className="hidden sm:inline">{localeFlags[locale]}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-44 rounded-lg border border-[#E8E4DF] bg-white shadow-lg z-50 py-1 pixel-shadow">
          {locales.map((loc) => (
            <button
              key={loc}
              onClick={() => {
                setLocale(loc);
                setOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors cursor-pointer ${
                locale === loc
                  ? "bg-[#E8DFF5] text-[#9B7FC7] font-medium"
                  : "text-[#7A7268] hover:bg-[#F5EDE3] hover:text-[#1A1714]"
              }`}
            >
              <span>{localeFlags[loc as Locale]}</span>
              <span>{localeNames[loc as Locale]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
