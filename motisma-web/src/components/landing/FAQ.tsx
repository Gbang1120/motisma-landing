"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const faqs = [
  {
    q: "Est-ce que Motisma est gratuit ?",
    a: "Oui, Motisma est gratuit avec 10 matchs ranked par mois. L'abonnement Pro debloque les matchs illimites et des stats avancees.",
  },
  {
    q: "Comment fonctionne l'arbitre IA ?",
    a: "Notre IA analyse le flux video de votre partie pour detecter les cartes jouees, verifier les regles et enregistrer chaque action. Sur la web app, c'est un systeme de confirmation mutuelle.",
  },
  {
    q: "Est-ce que mes donnees sont protegees ?",
    a: "Oui. Motisma respecte le RGPD. Aucune donnee biometrique n'est stockee. Vous pouvez supprimer votre compte et toutes vos donnees a tout moment.",
  },
  {
    q: "Puis-je jouer avec des cartes dans une autre langue ?",
    a: "Oui ! Motisma supporte les cartes en francais, anglais, allemand, espagnol, italien et japonais.",
  },
  {
    q: "Y a-t-il une app mobile ?",
    a: "L'app mobile Flutter est en developpement. En attendant, la web app vous permet de jouer depuis n'importe quel navigateur.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8 bg-[#FFF8F0]">
      <div className="mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714]">
            Questions frequentes
          </h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="rounded-lg border border-[#E8E4DF] bg-white overflow-hidden pixel-shadow"
            >
              <button
                className="flex w-full items-center justify-between p-5 text-left cursor-pointer"
                onClick={() =>
                  setOpenIndex(openIndex === i ? null : i)
                }
              >
                <span className="font-medium text-[#1A1714] pr-4">
                  {faq.q}
                </span>
                <ChevronDown
                  size={20}
                  className={cn(
                    "shrink-0 text-[#7A7268] transition-transform duration-200",
                    openIndex === i && "rotate-180"
                  )}
                />
              </button>
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="px-5 pb-5 text-[#7A7268] leading-relaxed">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
