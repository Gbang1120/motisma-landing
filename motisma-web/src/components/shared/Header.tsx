"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import Button from "@/components/ui/Button";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";
import { useTranslation } from "@/lib/i18n/LocaleContext";

interface HeaderProps {
  isAuthenticated?: boolean;
}

export default function Header({ isAuthenticated = false }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8E4DF] bg-[#FFF8F0]/90 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/images/logo.png" alt="Motisma" width={32} height={32} />
          <span className="text-2xl font-bold text-[#9B7FC7]">Motisma</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            href="/leaderboard"
            className="text-sm text-[#7A7268] hover:text-[#1A1714] transition-colors"
          >
            {t("nav.leaderboard")}
          </Link>
          <Link
            href="/blog"
            className="text-sm text-[#7A7268] hover:text-[#1A1714] transition-colors"
          >
            {t("nav.blog")}
          </Link>
          <LanguageSwitcher />
          <div className="flex items-center gap-3">
            <a href="https://discord.gg/motisma" target="_blank" rel="noopener noreferrer" className="text-[#7A7268] hover:text-[#5865F2] transition-colors" title="Discord">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
            </a>
            <a href="https://twitch.tv/motisma_gg" target="_blank" rel="noopener noreferrer" className="text-[#7A7268] hover:text-[#9146FF] transition-colors" title="Twitch">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z"/></svg>
            </a>
            <a href="https://kick.com/motisma" target="_blank" rel="noopener noreferrer" className="text-[#7A7268] hover:text-[#53FC18] transition-colors" title="Kick">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M2 2v20h6.667v-6.667L12 18.667 18.667 12 12 5.333V2H2zm6.667 6.667V12L5.333 8.667h3.334z"/></svg>
            </a>
          </div>
          {isAuthenticated ? (
            <Link href="/app">
              <Button size="sm">{t("nav.dashboard")}</Button>
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/auth/login">
                <Button variant="ghost" size="sm">
                  {t("nav.login")}
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button size="sm">{t("nav.register")}</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-[#7A7268] hover:text-[#1A1714] cursor-pointer"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E8E4DF] bg-[#FFF8F0] px-4 py-4">
          <div className="flex flex-col gap-3">
            <Link
              href="/leaderboard"
              className="text-[#7A7268] hover:text-[#1A1714] py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t("nav.leaderboard")}
            </Link>
            <Link
              href="/blog"
              className="text-[#7A7268] hover:text-[#1A1714] py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t("nav.blog")}
            </Link>
            {isAuthenticated ? (
              <Link href="/app" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full">{t("nav.dashboard")}</Button>
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button variant="ghost" className="w-full">
                    {t("nav.login")}
                  </Button>
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button className="w-full">{t("nav.register")}</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
