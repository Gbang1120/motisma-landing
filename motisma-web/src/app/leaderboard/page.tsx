import type { Metadata } from "next";
import Header from "@/components/shared/Header";
import Footer from "@/components/landing/Footer";
import Card from "@/components/ui/Card";
import RankBadge from "@/components/app/RankBadge";

export const metadata: Metadata = {
  title: "Classement mondial Pokemon TCG — Leaderboard Elo",
  description:
    "Classement mondial des joueurs de Pokemon TCG. Consulte les meilleurs joueurs par Elo, pays et ville.",
};

export default function PublicLeaderboardPage() {
  // This would fetch from Supabase server-side in production
  const placeholderPlayers = [
    { rank: 1, name: "ShadowAce", elo: 2150, country: "FR", matches: 142, winRate: 74 },
    { rank: 2, name: "DragonMaster", elo: 2080, country: "CH", matches: 98, winRate: 71 },
    { rank: 3, name: "PikaChamp", elo: 2020, country: "GB", matches: 115, winRate: 68 },
    { rank: 4, name: "LostZoneKing", elo: 1950, country: "DE", matches: 87, winRate: 70 },
    { rank: 5, name: "VSTARQueen", elo: 1890, country: "FR", matches: 76, winRate: 66 },
  ];

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <h1 className="text-4xl font-bold mb-4">Classement mondial</h1>
        <p className="text-[#7A7268] mb-10">
          Les meilleurs joueurs de Pokemon TCG classes par Elo. Joue des
          matchs sur Motisma pour apparaitre ici.
        </p>

        <Card className="overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8E4DF] bg-[#F5EDE3]/50">
                <th className="px-4 py-3 text-left text-[#7A7268] font-medium">#</th>
                <th className="px-4 py-3 text-left text-[#7A7268] font-medium">Joueur</th>
                <th className="px-4 py-3 text-right text-[#7A7268] font-medium">Elo</th>
                <th className="px-4 py-3 text-right text-[#7A7268] font-medium hidden sm:table-cell">Matchs</th>
                <th className="px-4 py-3 text-right text-[#7A7268] font-medium hidden sm:table-cell">Win%</th>
              </tr>
            </thead>
            <tbody>
              {placeholderPlayers.map((p) => (
                <tr key={p.rank} className="border-b border-[#E8E4DF]">
                  <td className="px-4 py-3 font-mono font-bold text-[#7A7268]">{p.rank}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <RankBadge elo={p.elo} size="sm" />
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-[#B8B0A6]">{p.country}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold">{p.elo}</td>
                  <td className="px-4 py-3 text-right text-[#7A7268] hidden sm:table-cell">{p.matches}</td>
                  <td className="px-4 py-3 text-right text-[#7A7268] hidden sm:table-cell">{p.winRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <p className="text-center text-sm text-[#7A7268] mt-8">
          Inscris-toi et joue 5 matchs pour apparaitre dans le classement.
        </p>
      </main>
      <Footer />
    </>
  );
}
