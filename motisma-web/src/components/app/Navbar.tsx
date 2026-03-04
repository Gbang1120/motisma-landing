"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Swords,
  Layers,
  Trophy,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";

const mobileNav = [
  { href: "/app", label: "Home", icon: LayoutDashboard },
  { href: "/app/match/new", label: "Jouer", icon: Swords },
  { href: "/app/decks", label: "Decks", icon: Layers },
  { href: "/app/leaderboard", label: "Classement", icon: Trophy },
];

export default function AppNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <>
      {/* Top bar for mobile */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b border-[#E8E4DF] bg-white/90 backdrop-blur-md px-4 h-14">
        <Link href="/app" className="text-xl font-bold text-[#9B7FC7]">
          Motisma
        </Link>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-[#7A7268] cursor-pointer"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-14 z-30 bg-white border-b border-[#E8E4DF] p-4">
          <button
            onClick={() => {
              handleLogout();
              setMenuOpen(false);
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 cursor-pointer"
          >
            <LogOut size={20} />
            Deconnexion
          </button>
        </div>
      )}

      {/* Bottom tab bar for mobile */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-[#E8E4DF] bg-white/95 backdrop-blur-md h-16 px-2">
        {mobileNav.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/app" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-1",
                active ? "text-[#9B7FC7]" : "text-[#7A7268]"
              )}
            >
              <item.icon size={20} />
              <span className="text-[10px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
