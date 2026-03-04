import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/shared/Header";
import Footer from "@/components/landing/Footer";
import WaitlistForm from "@/components/landing/WaitlistForm";

const cityData: Record<string, Record<string, { name: string; description: string }>> = {
  fr: {
    geneve: {
      name: "Geneve",
      description:
        "Geneve, ville internationale au bord du lac Leman, abrite une communaute Pokemon TCG dynamique. Des boutiques comme GameMania et la Ligue du Leman organisent regulierement des tournois. Rejoins les dresseurs genevois sur Motisma et grimpe le classement local !",
    },
    paris: {
      name: "Paris",
      description:
        "Paris est le coeur du Pokemon TCG en France. Avec des dizaines de boutiques, des tournois hebdomadaires et une communaute passionnee, la capitale offre un terrain de jeu ideal. Inscris-toi sur Motisma pour defier les meilleurs joueurs parisiens !",
    },
    lyon: {
      name: "Lyon",
      description:
        "Lyon possede une scene TCG en pleine croissance. Entre les boutiques specialisees et les clubs locaux, les joueurs lyonnais ont de quoi s'occuper. Motisma te permet de suivre ton progression et de te comparer aux meilleurs de la ville.",
    },
    lausanne: {
      name: "Lausanne",
      description:
        "Lausanne et la region vaudoise comptent de nombreux joueurs de Pokemon TCG. Que tu joues au Game Store ou lors d'evenements universitaires, Motisma enregistre chaque victoire.",
    },
    bruxelles: {
      name: "Bruxelles",
      description:
        "Bruxelles, capitale de l'Europe et du TCG belge ! Les boutiques comme Outpost Gamecenters et la communaute belge francophone sont prets pour l'arene Motisma.",
    },
  },
  en: {
    london: {
      name: "London",
      description:
        "London has one of the largest Pokemon TCG communities in Europe. From Dark Sphere to weekly league events, the city is packed with competitive players. Join Motisma and climb the London leaderboard!",
    },
    manchester: {
      name: "Manchester",
      description:
        "Manchester's TCG scene is growing fast. Local game stores host regular tournaments, and the Northern England community is thriving. Track your progress on Motisma!",
    },
  },
  de: {
    zurich: {
      name: "Zurich",
      description:
        "Zurich ist das Zentrum der Schweizer Pokemon TCG-Szene. Zahlreiche Turniere und engagierte Spieler machen die Stadt zu einem idealen Ort fur kompetitives TCG. Tritt Motisma bei!",
    },
    berlin: {
      name: "Berlin",
      description:
        "Berlin hat eine der grossten Pokemon TCG-Communities Deutschlands. Von Flagship-Stores bis zu Underground-Turnieren — Motisma hilft dir, an die Spitze zu kommen.",
    },
  },
};

interface CityPageProps {
  params: Promise<{ locale: string; city: string }>;
}

export async function generateMetadata({
  params,
}: CityPageProps): Promise<Metadata> {
  const { locale, city } = await params;
  const data = cityData[locale]?.[city];

  if (!data) return {};

  const titles: Record<string, string> = {
    fr: `Joueurs Pokemon TCG a ${data.name} — Classement & Boutiques | Motisma`,
    en: `Pokemon TCG Players in ${data.name} — Rankings & Shops | Motisma`,
    de: `Pokemon TCG Spieler in ${data.name} — Rangliste & Shops | Motisma`,
  };

  return {
    title: titles[locale] || titles.fr,
    description: data.description.slice(0, 160),
    openGraph: {
      title: titles[locale],
      description: data.description.slice(0, 160),
      type: "website",
    },
    alternates: {
      canonical: `https://motisma.gg/${locale}/${city}`,
    },
  };
}

export function generateStaticParams() {
  const params: { locale: string; city: string }[] = [];
  for (const [locale, cities] of Object.entries(cityData)) {
    for (const city of Object.keys(cities)) {
      params.push({ locale, city });
    }
  }
  return params;
}

export default async function CityPage({ params }: CityPageProps) {
  const { locale, city } = await params;
  const data = cityData[locale]?.[city];

  if (!data) notFound();

  const headings: Record<string, string> = {
    fr: `Joueurs Pokemon TCG a ${data.name}`,
    en: `Pokemon TCG Players in ${data.name}`,
    de: `Pokemon TCG Spieler in ${data.name}`,
  };

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <h1 className="text-4xl sm:text-5xl font-bold mb-6">
          {headings[locale] || headings.fr}
        </h1>

        <div className="rounded-2xl border border-[#E8E4DF] bg-white p-8 mb-12">
          <p className="text-lg text-[#7A7268] leading-relaxed">
            {data.description}
          </p>

          <div className="mt-8 grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-3xl font-bold font-mono text-[#9B7FC7]">--</p>
              <p className="text-sm text-[#7A7268] mt-1">
                {locale === "en" ? "Players" : "Joueurs"}
              </p>
            </div>
            <div>
              <p className="text-3xl font-bold font-mono text-[#FFD700]">--</p>
              <p className="text-sm text-[#7A7268] mt-1">
                {locale === "en" ? "Matches" : "Matchs"}
              </p>
            </div>
            <div>
              <p className="text-3xl font-bold font-mono text-[#6BC4A6]">--</p>
              <p className="text-sm text-[#7A7268] mt-1">
                {locale === "en" ? "Shops" : "Boutiques"}
              </p>
            </div>
          </div>
        </div>

        <WaitlistForm />
      </main>
      <Footer />
    </>
  );
}
