"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ShieldAlert,
  BarChart3,
  ScrollText,
  Mail,
  LogOut,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Vue d'ensemble", icon: LayoutDashboard },
  { href: "/admin/players", label: "Joueurs", icon: Users },
  { href: "/admin/reports", label: "Signalements", icon: ShieldAlert },
  { href: "/admin/analytics", label: "Analytiques", icon: BarChart3 },
  { href: "/admin/audit", label: "Audit Log", icon: ScrollText },
  { href: "/admin/waitlist", label: "Waitlist", icon: Mail },
];

export default function AdminShell({
  children,
  userEmail,
}: {
  children: React.ReactNode;
  userEmail: string;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-[#0F1923]">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r border-[#1E2D3D] bg-[#0B1219] flex flex-col">
        <div className="px-5 py-5 border-b border-[#1E2D3D]">
          <Link href="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#FF6B35] flex items-center justify-center">
              <ShieldAlert size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white">Motisma Admin</h1>
              <p className="text-[10px] text-[#8899A6]">Dashboard</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#FF6B35]/10 text-[#FF6B35]"
                    : "text-[#8899A6] hover:bg-[#1A2634] hover:text-white"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-[#1E2D3D]">
          <p className="px-3 text-[10px] text-[#8899A6] truncate mb-2">
            {userEmail}
          </p>
          <Link
            href="/app"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#8899A6] hover:bg-[#1A2634] hover:text-white transition-colors"
          >
            <LogOut size={16} />
            Retour app
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 py-8">{children}</div>
      </main>
    </div>
  );
}
