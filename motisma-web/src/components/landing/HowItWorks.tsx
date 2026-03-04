"use client";

import { motion } from "framer-motion";
import { ScanLine, QrCode, Swords, TrendingUp } from "lucide-react";

const steps = [
  {
    icon: ScanLine,
    title: "Scanne ton deck",
    description:
      "Enregistre ton deck en scannant tes cartes ou en collant ta liste.",
    number: "01",
  },
  {
    icon: QrCode,
    title: "Trouve un adversaire",
    description:
      "Partage un code QR ou PIN avec ton adversaire, en personne.",
    number: "02",
  },
  {
    icon: Swords,
    title: "Joue ta partie",
    description:
      "L'IA arbitre votre duel en temps reel et enregistre chaque action.",
    number: "03",
  },
  {
    icon: TrendingUp,
    title: "Progresse",
    description:
      "Ton Elo evolue, ton rang monte, tes stats s'enrichissent.",
    number: "04",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="px-4 py-24 sm:px-6 lg:px-8 bg-[#F5EDE3]">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714]">
            Comment ca marche
          </h2>
          <p className="mt-4 text-[#7A7268] max-w-xl mx-auto">
            4 etapes pour transformer chaque partie en experience competitive.
          </p>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative text-center"
            >
              <span className="text-6xl font-bold font-mono text-[#E8E4DF] absolute -top-2 left-1/2 -translate-x-1/2 select-none">
                {step.number}
              </span>
              <div className="relative z-10 pt-8">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-[#D4F5E6]">
                  <step.icon size={28} className="text-[#6BC4A6]" />
                </div>
                <h3 className="text-lg font-bold mb-2 text-[#1A1714]">{step.title}</h3>
                <p className="text-sm text-[#7A7268] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
