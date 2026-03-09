"use client";

import { useState, useEffect } from "react";
import { ArrowRight, Globe, Search, Trophy } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LocaleContext";
import { RANK_COLORS } from "@/lib/constants";

/* ── Deterministic pseudo-random ── */
function hash(str: string) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h) + str.charCodeAt(i);
  return Math.abs(h);
}
function seeded(seed: number) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

/* ── Data ── */
const ARCHETYPES = [
  "Charizard ex", "Lugia VSTAR", "Lost Box", "Gardevoir ex", "Miraidon ex",
  "Giratina VSTAR", "Roaring Moon ex", "Chien-Pao ex", "Regidrago VSTAR",
  "Dragapult ex", "Tauros ex", "Arceus VSTAR", "Iron Thorns ex", "Snorlax Stall",
];

const COUNTRIES = [
  { code: "WORLD", flag: "🌍", name: "Mondial" },
  { code: "FR", flag: "🇫🇷", name: "France" },
  { code: "US", flag: "🇺🇸", name: "USA" },
  { code: "JP", flag: "🇯🇵", name: "Japan" },
  { code: "KR", flag: "🇰🇷", name: "Korea" },
  { code: "DE", flag: "🇩🇪", name: "Deutschland" },
  { code: "ES", flag: "🇪🇸", name: "Espana" },
  { code: "CN", flag: "🇨🇳", name: "China" },
  { code: "CA", flag: "🇨🇦", name: "Canada" },
  { code: "GB", flag: "🇬🇧", name: "UK" },
  { code: "BR", flag: "🇧🇷", name: "Brasil" },
  { code: "AU", flag: "🇦🇺", name: "Australia" },
  { code: "CH", flag: "🇨🇭", name: "Suisse" },
];

const NAMES: Record<string, string[]> = {
  FR: ["Lucas Dupont", "Theo Martin", "Camille Bernard", "Jade Leroy", "Noah Simon", "Alexandre Petit", "Tom Moreau", "Sofia Laurent", "Ethan Robert", "Chloe Thomas", "Maxime Durand", "Emma Roux", "Arthur Blanc", "Lea Faure", "Hugo Garnier", "Mathieu Morel", "Clara Girard", "Louis Mercier", "Manon Lambert", "Jules Bonnet"],
  US: ["Tyler Smith", "Zoe Johnson", "Brandon Davis", "Mia Wilson", "Ryan Moore", "Ashley Taylor", "Kevin Brown", "Lily Anderson", "Jake Thomas", "Emily Jackson", "Derek White", "Maya Harris", "Chris Martin", "Sarah Lee", "Justin Garcia", "Avery Robinson", "Drew Clark", "Morgan Lewis", "Casey Walker", "Jordan Hall"],
  JP: ["Haruto Tanaka", "Sakura Suzuki", "Kaito Sato", "Yuki Watanabe", "Ren Yamamoto", "Hina Nakamura", "Sota Kobayashi", "Aoi Kato", "Riku Yoshida", "Yuna Ito", "Hayato Sasaki", "Mei Yamaguchi", "Sora Matsumoto", "Nana Inoue", "Ryota Kimura", "Hinata Hayashi", "Takumi Shimizu", "Mio Yamada", "Daichi Mori", "Kokona Abe"],
  KR: ["Junho Kim", "Jiyeon Lee", "Minho Park", "Soyeon Choi", "Hyunwoo Jeong", "Yuna Kang", "Seungjun Jo", "Dahyun Yoon", "Dongwook Jang", "Jisoo Im", "Taehyun Han", "Minji Shin", "Wonjun Seo", "Yeri Kwon", "Junhyeok Oh", "Chaeyoung Song", "Sungmin Hwang", "Nayeon Ahn", "Jihoon Ryu", "Eunbi Bae"],
  DE: ["Felix Mueller", "Lukas Schmidt", "Marie Schneider", "Leon Fischer", "Sophie Weber", "Ben Meyer", "Hannah Wagner", "Max Becker", "Lena Schulz", "Julian Hofmann", "Mila Koch", "Noah Werner", "Clara Braun", "Finn Zimmermann", "Leonie Krause", "Tim Hartmann", "Laura Schmitt", "Paul Lang", "Anna Schwarz", "Moritz Richter"],
  ES: ["Pablo Garcia", "Carlos Martinez", "Maria Lopez", "Juan Gonzalez", "Ana Hernandez", "Luis Perez", "Elena Torres", "Sergio Ramirez", "Laura Flores", "Diego Sanchez", "Carmen Moreno", "Alvaro Ruiz", "Sofia Jimenez", "Miguel Diaz", "Lucia Romero", "David Navarro", "Alba Gutierrez", "Raul Ortega", "Irene Serrano", "Andres Molina"],
  CN: ["Wei Zhang", "Hao Wang", "Mei Li", "Lei Liu", "Xiao Chen", "Jian Yang", "Lin Huang", "Tao Zhao", "Yue Wu", "Cheng Zhou", "Ting Xu", "Peng Sun", "Rui Ma", "Xin Zhu", "Fang Hu", "Qian Guo", "Bo He", "Min Luo", "Nan Liang", "Yu Song"],
  CA: ["Liam Campbell", "Emma MacKenzie", "Noah Morrison", "Olivia Thompson", "Ethan Stewart", "Ava Murray", "Mason Reid", "Charlotte Ross", "Logan Fraser", "Sophia Grant", "Caden Mitchell", "Grace Cameron", "Carter MacDonald", "Ella Hamilton", "Owen Robertson", "Zoe Douglas", "Lucas Henderson", "Lily Graham", "James Duncan", "Maya Shaw"],
  GB: ["James Taylor", "Olivia Brown", "Harry Wilson", "Emily Davies", "George Evans", "Sophie Thomas", "Charlie Roberts", "Isla Johnson", "Oscar Walker", "Amelia Robinson", "Jack Wright", "Mia Thompson", "Leo Clarke", "Grace Hall", "Alfie Green", "Chloe Lewis", "Archie Harris", "Ruby Martin", "Henry Moore", "Ella Jackson"],
  BR: ["Lucas Silva", "Ana Santos", "Pedro Oliveira", "Julia Costa", "Mateus Pereira", "Maria Souza", "Gabriel Lima", "Isabella Fernandes", "Rafael Almeida", "Larissa Ribeiro", "Thiago Martins", "Camila Carvalho", "Bruno Gomes", "Leticia Rocha", "Gustavo Araujo", "Amanda Nascimento", "Felipe Barbosa", "Bianca Moura", "Diego Cardoso", "Natalia Dias"],
  AU: ["Jack Mitchell", "Sophie Clarke", "Liam Turner", "Chloe Walker", "Noah Harris", "Emily Cooper", "Oliver Morgan", "Grace Kelly", "Ethan James", "Mia Stewart", "Thomas Anderson", "Ruby Campbell", "James Mitchell", "Lily Watson", "William Bailey", "Ella Murray", "Lucas Henderson", "Zoe Richardson", "Alexander Brooks", "Isabella Gray"],
  CH: ["Nico Mueller", "Lena Meier", "Fabian Schmid", "Mia Keller", "Simon Huber", "Anna Weber", "Jonas Brunner", "Sara Frei", "Dominik Zimmermann", "Julia Bauer", "Patrick Baumann", "Lisa Gerber", "Marco Fischer", "Laura Steiner", "Raphael Roth", "Nina Vogt", "Jan Bieri", "Lea Suter", "David Wyss", "Nadine Moser"],
};

interface Player {
  rank: number;
  name: string;
  flag: string;
  elo: number;
  eloChange: number;
  winRate: number;
  matches: number;
  tier: string;
  archetype: string;
}

function getTier(elo: number) {
  if (elo >= 2000) return "Master";
  if (elo >= 1800) return "Diamond";
  if (elo >= 1600) return "Platinum";
  if (elo >= 1400) return "Gold";
  if (elo >= 1200) return "Silver";
  return "Bronze";
}

function generatePlayers(countryCode: string, format: string): Player[] {
  const isWorld = countryCode === "WORLD";
  const fmtSeed = format === "expanded" ? 100 : format === "glc" ? 200 : 0;
  const allCountries = COUNTRIES.filter(c => c.code !== "WORLD");
  const players: Player[] = [];

  for (let i = 0; i < 20; i++) {
    const seed = hash((isWorld ? "world" : countryCode) + format + i + "v4") + fmtSeed;
    const country = isWorld
      ? allCountries[Math.floor(seeded(seed) * allCountries.length)]
      : (COUNTRIES.find(c => c.code === countryCode) || COUNTRIES[1]);
    const names = NAMES[country.code] || NAMES.FR;
    const name = isWorld
      ? names[Math.floor(seeded(seed + 1) * names.length)]
      : names[i % names.length];
    const baseElo = isWorld ? 2650 : 2400;
    const drop = isWorld ? 42 : 55;
    const elo = baseElo - i * drop + Math.floor(seeded(seed + 6) * 20);
    const eloChange = Math.floor(seeded(seed + 19) * 48) - 16;
    const winRate = +(72 - i * 1.1 + seeded(seed + 13) * 8).toFixed(1);
    const matches = 120 + Math.floor(seeded(seed + 9) * 200);
    const archetype = ARCHETYPES[Math.floor(seeded(seed + 5) * ARCHETYPES.length)];

    players.push({
      rank: i + 1, name, flag: country.flag,
      elo, eloChange, winRate, matches, tier: getTier(elo), archetype,
    });
  }
  return players;
}

const RANK_MEDALS = ["🥇", "🥈", "🥉"];

/* ── Main Component ── */
export default function LeaderboardPreview() {
  const { t } = useTranslation();
  const [format, setFormat] = useState("standard");
  const [activeCountry, setActiveCountry] = useState("WORLD");
  const [players, setPlayers] = useState<Player[]>([]);
  const [flashIdx, setFlashIdx] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [mounted, setMounted] = useState(false);

  // Generate data only on client to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
    setPlayers(generatePlayers("WORLD", "standard"));
  }, []);

  useEffect(() => {
    if (!mounted) return;
    setPlayers(generatePlayers(activeCountry, format));
  }, [format, activeCountry, mounted]);

  // Simulated live flash
  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      setFlashIdx(Math.floor(Math.random() * 20));
      setTimeout(() => setFlashIdx(null), 1200);
    }, 4000);
    return () => clearInterval(interval);
  }, [mounted]);

  const tierColor = (tier: string) => RANK_COLORS[tier] || "#7A7268";
  const tierBg = (tier: string) => {
    const colors: Record<string, string> = {
      Master: "rgba(255,69,0,0.08)", Diamond: "rgba(185,242,255,0.15)",
      Platinum: "rgba(229,228,226,0.15)", Gold: "rgba(255,215,0,0.1)",
      Silver: "rgba(192,192,192,0.1)", Bronze: "rgba(205,127,50,0.1)",
    };
    return colors[tier] || "rgba(0,0,0,0.04)";
  };

  const filteredPlayers = search
    ? players.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    : players;

  const activeCountryData = COUNTRIES.find(c => c.code === activeCountry) || COUNTRIES[0];

  // Don't render anything on server — render only after mount to avoid hydration issues
  if (!mounted) {
    return (
      <section id="leaderboard-preview" className="px-4 py-24 sm:px-6 lg:px-8 bg-gradient-to-b from-[#FFF8F0] to-[#F5EDE3]">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714]">
            {t("liveLeaderboard.title")}
          </h2>
          <p className="mt-3 text-[#7A7268]">{t("liveLeaderboard.subtitle")}</p>
          <div className="mt-10 text-[#7A7268]">{t("common.loading")}</div>
        </div>
      </section>
    );
  }

  return (
    <section id="leaderboard-preview" className="px-4 py-24 sm:px-6 lg:px-8 bg-gradient-to-b from-[#FFF8F0] to-[#F5EDE3]">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4 rounded-full border border-red-200 bg-red-50 px-4 py-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
            </span>
            <span className="text-xs font-semibold text-red-600 uppercase tracking-wider">
              {t("liveLeaderboard.live_badge")}
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714]">
            {t("liveLeaderboard.title")}
          </h2>
          <p className="mt-3 text-[#7A7268] max-w-lg mx-auto">
            {t("liveLeaderboard.subtitle")}
          </p>
        </div>

        {/* Stats pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {[
            { icon: "🎴", value: "48,291", label: t("liveLeaderboard.stat_trainers") },
            { icon: "⚔️", value: "1,247,833", label: t("liveLeaderboard.stat_matches") },
            { icon: "🌍", value: "31", label: t("liveLeaderboard.stat_countries") },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-2 rounded-xl border border-[#E8E4DF] bg-white px-4 py-2.5 shadow-sm">
              <span className="text-lg">{s.icon}</span>
              <div>
                <p className="text-sm font-bold font-mono text-[#9B7FC7]">{s.value}</p>
                <p className="text-[10px] text-[#7A7268] uppercase tracking-wide">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Country tabs */}
        <div className="mb-4">
          <div
            className="flex gap-2 overflow-x-auto pb-2"
            style={{ scrollbarWidth: "none" }}
          >
            {COUNTRIES.map((c) => (
              <button
                key={c.code}
                onClick={() => { setActiveCountry(c.code); setSearch(""); }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                  activeCountry === c.code
                    ? "bg-[#9B7FC7] text-white shadow-md"
                    : "bg-white border border-[#E8E4DF] text-[#7A7268] hover:border-[#9B7FC7] hover:text-[#9B7FC7]"
                }`}
              >
                <span className="text-base">{c.flag}</span>
                {c.code === "WORLD" && (
                  <Globe size={12} className={activeCountry === c.code ? "text-white" : "text-[#7A7268]"} />
                )}
                <span className="hidden sm:inline">{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Format tabs + Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex gap-2">
            {["standard", "expanded", "glc"].map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={`px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  format === f
                    ? "bg-[#1A1714] text-white shadow-sm"
                    : "bg-white border border-[#E8E4DF] text-[#7A7268] hover:border-[#1A1714] hover:text-[#1A1714]"
                }`}
              >
                {f === "glc" ? "GLC" : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-white border border-[#E8E4DF] rounded-lg px-3 py-1.5 focus-within:border-[#9B7FC7] transition-colors">
            <Search size={14} className="text-[#7A7268]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("common.search") + "..."}
              className="bg-transparent border-none outline-none text-xs text-[#1A1714] w-32 placeholder:text-[#B8B0A6]"
            />
          </div>
        </div>

        {/* Panel title */}
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-bold text-[#1A1714] flex items-center gap-2">
            <span className="text-lg">{activeCountryData.flag}</span>
            {activeCountry === "WORLD"
              ? t("liveLeaderboard.title")
              : `Top ${t("liveLeaderboard.col_trainer")}s — ${activeCountryData.name}`}
          </h3>
          <span className="text-[10px] font-semibold text-red-500 flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
            </span>
            LIVE
          </span>
        </div>

        {/* Leaderboard table */}
        <div className="rounded-2xl border border-[#E8E4DF] bg-white shadow-lg overflow-hidden">
          {/* Table header */}
          <div className="hidden sm:flex items-center gap-3 px-5 py-3 border-b border-[#E8E4DF] bg-[#F9F5F0]">
            <span className="w-8 text-[10px] font-semibold text-[#7A7268] uppercase tracking-wider text-center shrink-0">#</span>
            <span className="flex-1 text-[10px] font-semibold text-[#7A7268] uppercase tracking-wider">{t("liveLeaderboard.col_trainer")}</span>
            <span className="text-[10px] font-semibold text-[#7A7268] uppercase tracking-wider shrink-0 w-20">{t("liveLeaderboard.col_rank")}</span>
            <span className="w-20 text-[10px] font-semibold text-[#7A7268] uppercase tracking-wider text-center shrink-0">{t("liveLeaderboard.col_winrate")}</span>
            <span className="w-20 text-[10px] font-semibold text-[#7A7268] uppercase tracking-wider text-right shrink-0">Elo</span>
          </div>

          {/* Rows */}
          <div className="divide-y divide-[#F0EBE4]">
            {filteredPlayers.map((p, i) => (
              <div
                key={`${activeCountry}-${format}-${p.rank}`}
                className={`flex items-center gap-3 px-4 sm:px-5 py-3 transition-colors duration-300 ${
                  flashIdx === i ? "bg-[#E8DFF5]/40" : "hover:bg-[#F9F5F0]"
                }`}
              >
                {/* Rank */}
                <div className="w-8 text-center shrink-0">
                  {i < 3 ? (
                    <span className="text-lg">{RANK_MEDALS[i]}</span>
                  ) : (
                    <span className="text-sm font-bold font-mono text-[#7A7268]">{p.rank}</span>
                  )}
                </div>

                {/* Player */}
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  <div
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-xs sm:text-sm font-bold shrink-0"
                    style={{ backgroundColor: tierBg(p.tier), color: tierColor(p.tier) }}
                  >
                    {p.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-semibold text-[#1A1714] truncate">
                      {activeCountry === "WORLD" && <span className="mr-1">{p.flag}</span>}
                      {p.name}
                    </p>
                    <p className="text-[9px] sm:text-[10px] text-[#7A7268] truncate">
                      {p.archetype} · {p.matches} {t("liveLeaderboard.matches_label")}
                    </p>
                  </div>
                </div>

                {/* Tier badge — desktop only */}
                <div className="hidden sm:block shrink-0 w-20">
                  <span
                    className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                    style={{ backgroundColor: tierBg(p.tier), color: tierColor(p.tier), border: `1px solid ${tierColor(p.tier)}30` }}
                  >
                    {p.tier}
                  </span>
                </div>

                {/* Win rate — desktop only */}
                <div className="hidden sm:block w-20 shrink-0">
                  <p className="text-xs font-semibold text-[#1A1714] text-center">{p.winRate}%</p>
                  <div className="h-1 w-full rounded bg-[#E8E4DF] mt-1">
                    <div className="h-1 rounded bg-gradient-to-r from-[#9B7FC7] to-[#C3B1E1]" style={{ width: `${p.winRate}%` }} />
                  </div>
                </div>

                {/* Elo */}
                <div className="text-right shrink-0 w-16 sm:w-20">
                  <p className="text-sm font-bold font-mono text-[#9B7FC7]">{p.elo.toLocaleString()}</p>
                  <p className={`text-[10px] font-semibold ${p.eloChange > 0 ? "text-green-500" : p.eloChange < 0 ? "text-red-400" : "text-[#7A7268]"}`}>
                    {p.eloChange > 0 ? "+" : ""}{p.eloChange}
                  </p>
                  <span
                    className="sm:hidden inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[8px] font-bold uppercase mt-0.5"
                    style={{ backgroundColor: tierBg(p.tier), color: tierColor(p.tier) }}
                  >
                    {p.tier}
                  </span>
                </div>
              </div>
            ))}

            {filteredPlayers.length === 0 && (
              <div className="text-center py-10 text-[#7A7268] text-sm">
                {t("common.no_results")}
              </div>
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-8">
          <a
            href="/leaderboard"
            className="inline-flex items-center gap-2 rounded-full bg-[#9B7FC7] px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#8A6DB8] transition-colors"
          >
            {t("liveLeaderboard.cta")}
            <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
