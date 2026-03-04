"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Swords,
  Layers,
  Trophy,
  History,
  Settings,
  LogOut,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const navItems = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/match/new", label: "Jouer", icon: Swords },
  { href: "/app/decks", label: "Mes decks", icon: Layers },
  { href: "/app/leaderboard", label: "Classement", icon: Trophy },
  { href: "/app/history", label: "Historique", icon: History },
  { href: "/app/profile", label: "Profil", icon: User },
  { href: "/app/settings", label: "Parametres", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-[#E8E4DF] bg-white">
      <div className="flex h-16 items-center px-6 border-b border-[#E8E4DF]">
        <Link href="/" className="text-xl font-bold text-[#9B7FC7]">
          Motisma
        </Link>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/app" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#E8DFF5] text-[#9B7FC7]"
                  : "text-[#7A7268] hover:bg-[#F5EDE3] hover:text-[#1A1714]"
              )}
            >
              <item.icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-[#E8E4DF]">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#7A7268] hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer"
        >
          <LogOut size={20} />
          Deconnexion
        </button>
      </div>
    </aside>
  );
}
