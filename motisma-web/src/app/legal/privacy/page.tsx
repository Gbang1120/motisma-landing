import type { Metadata } from "next";
import Header from "@/components/shared/Header";
import Footer from "@/components/landing/Footer";

export const metadata: Metadata = {
  title: "Politique de confidentialite",
  description: "Politique de confidentialite de Motisma. Protection des donnees RGPD.",
};

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <h1 className="text-4xl font-bold mb-8">Politique de confidentialite</h1>
        <p className="text-sm text-[#7A7268] mb-8">
          Derniere mise a jour : 26 fevrier 2026
        </p>

        <div className="space-y-8 text-[#7A7268] leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              1. Responsable du traitement
            </h2>
            <p>
              Motisma est responsable du traitement de vos donnees personnelles
              conformement au Reglement General sur la Protection des Donnees (RGPD).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              2. Donnees collectees
            </h2>
            <ul className="list-disc list-inside space-y-1">
              <li>Email et nom d&apos;utilisateur (inscription)</li>
              <li>Pays et ville (optionnel, pour le classement local)</li>
              <li>Donnees de jeu : decks, matchs, scores Elo</li>
              <li>Donnees techniques : adresse IP, user-agent (logs de securite)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              3. Donnees NON collectees
            </h2>
            <ul className="list-disc list-inside space-y-1">
              <li>Aucune donnee biometrique</li>
              <li>Aucune capture de visage</li>
              <li>Aucun tracking publicitaire tiers</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              4. Vos droits
            </h2>
            <p>Conformement au RGPD, vous disposez des droits suivants :</p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li>Droit d&apos;acces a vos donnees</li>
              <li>Droit de rectification</li>
              <li>Droit a l&apos;effacement (suppression de compte)</li>
              <li>Droit a la portabilite (export de vos donnees)</li>
              <li>Droit d&apos;opposition au traitement</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              5. Conservation des donnees
            </h2>
            <p>
              Vos donnees sont conservees tant que votre compte est actif. Les logs
              de securite sont automatiquement supprimes apres 90 jours. Vous pouvez
              supprimer votre compte et toutes vos donnees a tout moment depuis les
              parametres.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#1A1714] mb-3">
              6. Contact
            </h2>
            <p>
              Pour toute question relative a vos donnees personnelles :
              privacy@motisma.gg
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
