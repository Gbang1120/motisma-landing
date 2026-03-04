import type { Metadata } from "next";
import Header from "@/components/shared/Header";
import Footer from "@/components/landing/Footer";

export const metadata: Metadata = {
  title: "Conditions generales d'utilisation",
  description: "Conditions generales d'utilisation de Motisma.",
};

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <h1 className="text-4xl font-bold mb-8">
          Conditions generales d&apos;utilisation
        </h1>
        <p className="text-sm text-[#7A7268] mb-8">
          Derniere mise a jour : 26 fevrier 2026
        </p>

        <div className="space-y-8 text-[#7A7268] leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              1. Objet
            </h2>
            <p>
              Les presentes conditions regissent l&apos;utilisation de la plateforme
              Motisma, accessible via le site web motisma.gg et l&apos;application
              mobile associee.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              2. Inscription
            </h2>
            <p>
              L&apos;inscription est gratuite et ouverte a toute personne agee de 13
              ans minimum. Les utilisateurs de moins de 16 ans doivent disposer
              de l&apos;autorisation parentale.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              3. Regles de conduite
            </h2>
            <ul className="list-disc list-inside space-y-1">
              <li>Fair play obligatoire dans tous les matchs</li>
              <li>Interdiction de triche ou d&apos;exploitation de bugs</li>
              <li>Respect des adversaires et de la communaute</li>
              <li>Un seul compte par personne</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              4. Systeme de classement
            </h2>
            <p>
              Le classement Elo est calcule automatiquement apres chaque match
              confirme par les deux joueurs. Motisma se reserve le droit de
              corriger les scores en cas de triche avere.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              5. Sanctions
            </h2>
            <p>
              Tout comportement contraire aux regles peut entrainer un
              avertissement, une suspension temporaire ou un bannissement
              permanent du compte.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              6. Propriete intellectuelle
            </h2>
            <p>
              Pokemon et Pokemon TCG sont des marques de The Pokemon Company.
              Motisma n&apos;est pas affilie, approuve ou sponsorise par The Pokemon
              Company ou Nintendo.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
