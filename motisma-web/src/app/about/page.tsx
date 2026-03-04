import type { Metadata } from "next";
import Header from "@/components/shared/Header";
import Footer from "@/components/landing/Footer";

export const metadata: Metadata = {
  title: "A propos de Motisma",
  description:
    "Decouvrez Motisma, la premiere plateforme mondiale qui transforme chaque partie de Pokemon TCG physique en un duel arbitre par IA.",
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <h1 className="text-4xl font-bold mb-8">A propos de Motisma</h1>

        <div className="prose max-w-none space-y-6 text-[#7A7268]">
          <p className="text-lg text-[#1A1714]">
            Motisma est la premiere plateforme mondiale qui transforme chaque
            partie de Pokemon TCG physique en un duel homologue, arbitre par
            une intelligence artificielle, et enregistre dans un classement
            mondial continu.
          </p>

          <h2 className="text-2xl font-bold text-[#1A1714] mt-10">
            Notre mission
          </h2>
          <p>
            Nous croyons que chaque partie de Pokemon TCG devrait compter.
            Que vous jouiez dans votre salon, dans une boutique locale ou
            lors d&apos;un tournoi, votre niveau merite d&apos;etre reconnu.
          </p>

          <h2 className="text-2xl font-bold text-[#1A1714] mt-10">
            Comment ca marche
          </h2>
          <p>
            Motisma utilise un systeme de classement Elo — le meme que celui
            utilise aux echecs — pour evaluer objectivement le niveau de
            chaque joueur. Chaque victoire et chaque defaite fait evoluer
            votre score.
          </p>
          <p>
            Notre arbitre IA supervise vos parties en temps reel : il
            detecte les cartes jouees, verifie les regles et garantit
            l&apos;integrite de chaque match.
          </p>

          <h2 className="text-2xl font-bold text-[#1A1714] mt-10">
            Nos valeurs
          </h2>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong className="text-[#1A1714]">Fair play</strong> — Un
              systeme anti-triche et de double confirmation pour garantir
              l&apos;integrite.
            </li>
            <li>
              <strong className="text-[#1A1714]">Accessibilite</strong> —
              Gratuit pour jouer, pas de barriere a l&apos;entree.
            </li>
            <li>
              <strong className="text-[#1A1714]">Communaute</strong> —
              Ligues locales, boutiques partenaires, tournois ouverts.
            </li>
            <li>
              <strong className="text-[#1A1714]">Vie privee</strong> — RGPD
              des le jour 1, zero tracking tiers.
            </li>
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
