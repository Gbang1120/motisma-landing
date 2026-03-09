"use client";

import { useEffect, useState } from "react";
import { Mail, Download, Globe, Calendar } from "lucide-react";

interface WaitlistEntry {
  id: string;
  email: string;
  country_code: string | null;
  city: string | null;
  preferred_format: string | null;
  preferred_language: string | null;
  referral_code: string | null;
  confirmed: boolean;
  created_at: string;
}

const FLAG_MAP: Record<string, string> = {
  FR: "\u{1F1EB}\u{1F1F7}", US: "\u{1F1FA}\u{1F1F8}", JP: "\u{1F1EF}\u{1F1F5}",
  DE: "\u{1F1E9}\u{1F1EA}", KR: "\u{1F1F0}\u{1F1F7}", ES: "\u{1F1EA}\u{1F1F8}",
  CN: "\u{1F1E8}\u{1F1F3}", CH: "\u{1F1E8}\u{1F1ED}", CA: "\u{1F1E8}\u{1F1E6}",
  GB: "\u{1F1EC}\u{1F1E7}", BR: "\u{1F1E7}\u{1F1F7}", AU: "\u{1F1E6}\u{1F1FA}",
};

export default function WaitlistPage() {
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetch("/api/admin/waitlist")
      .then((r) => r.json())
      .then((data) => {
        setEntries(data.entries || []);
        setTotal(data.total || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function exportCSV() {
    const header = "Email,Pays,Ville,Format,Langue,Referral,Confirme,Date\n";
    const rows = entries
      .map(
        (e) =>
          `${e.email},${e.country_code || ""},${e.city || ""},${e.preferred_format || ""},${e.preferred_language || ""},${e.referral_code || ""},${e.confirmed},${e.created_at}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `motisma-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Country distribution
  const countryMap: Record<string, number> = {};
  entries.forEach((e) => {
    if (e.country_code) countryMap[e.country_code] = (countryMap[e.country_code] || 0) + 1;
  });
  const topCountries = Object.entries(countryMap).sort(([, a], [, b]) => b - a).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Mail size={24} className="text-[#F4A261]" />
          Waitlist
        </h1>
        <div className="flex gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6BC4A6] text-white text-sm font-medium hover:bg-[#5AB393] transition-colors cursor-pointer"
          >
            <Download size={16} />
            Export CSV
          </button>
          <button
            onClick={() => window.open("/api/admin/export-pdf?type=waitlist", "_blank")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF6B35] text-white text-sm font-medium hover:bg-[#E55A2B] transition-colors cursor-pointer"
          >
            <Download size={16} />
            Export PDF
          </button>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-4">
          <Mail size={18} className="text-[#F4A261] mb-2" />
          <p className="text-2xl font-bold font-mono text-white">{total}</p>
          <p className="text-[10px] text-[#8899A6] uppercase">Total inscrits</p>
        </div>
        <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-4">
          <Calendar size={18} className="text-[#6BC4A6] mb-2" />
          <p className="text-2xl font-bold font-mono text-white">
            {entries.filter((e) => e.confirmed).length}
          </p>
          <p className="text-[10px] text-[#8899A6] uppercase">Confirmes</p>
        </div>
        <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-4">
          <Globe size={18} className="text-[#5B8DEF] mb-2" />
          <p className="text-2xl font-bold font-mono text-white">
            {Object.keys(countryMap).length}
          </p>
          <p className="text-[10px] text-[#8899A6] uppercase">Pays</p>
        </div>
        <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-4">
          <p className="text-[10px] text-[#8899A6] uppercase mb-2">Top pays</p>
          <div className="space-y-1">
            {topCountries.map(([code, count]) => (
              <div key={code} className="flex items-center justify-between text-xs">
                <span className="text-white">{FLAG_MAP[code] || ""} {code}</span>
                <span className="font-mono text-[#8899A6]">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1E2D3D] text-[#8899A6] text-[10px] uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-3 py-3 text-left">Pays</th>
                <th className="px-3 py-3 text-left">Ville</th>
                <th className="px-3 py-3 text-center">Format</th>
                <th className="px-3 py-3 text-center">Langue</th>
                <th className="px-3 py-3 text-center">Referral</th>
                <th className="px-3 py-3 text-center">Confirme</th>
                <th className="px-3 py-3 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D3D]">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8} className="px-4 py-4">
                      <div className="h-4 rounded bg-[#0F1923] animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[#8899A6]">
                    Aucune inscription en waitlist
                  </td>
                </tr>
              ) : (
                entries.map((e) => (
                  <tr key={e.id} className="hover:bg-[#0F1923] transition-colors">
                    <td className="px-4 py-3 text-white">{e.email}</td>
                    <td className="px-3 py-3 text-xs text-white">
                      {e.country_code ? `${FLAG_MAP[e.country_code] || ""} ${e.country_code}` : "-"}
                    </td>
                    <td className="px-3 py-3 text-xs text-[#8899A6]">{e.city || "-"}</td>
                    <td className="px-3 py-3 text-center text-xs text-[#8899A6]">{e.preferred_format || "-"}</td>
                    <td className="px-3 py-3 text-center text-xs text-[#8899A6]">{e.preferred_language || "-"}</td>
                    <td className="px-3 py-3 text-center">
                      {e.referral_code ? (
                        <code className="text-[10px] text-[#9B7FC7]">{e.referral_code}</code>
                      ) : (
                        <span className="text-[#8899A6]">-</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {e.confirmed ? (
                        <span className="rounded-md bg-[#6BC4A6]/10 px-2 py-0.5 text-[10px] font-bold text-[#6BC4A6]">OUI</span>
                      ) : (
                        <span className="rounded-md bg-[#8899A6]/10 px-2 py-0.5 text-[10px] font-bold text-[#8899A6]">NON</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-right text-xs text-[#8899A6]">
                      {new Date(e.created_at).toLocaleDateString("fr-FR")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
