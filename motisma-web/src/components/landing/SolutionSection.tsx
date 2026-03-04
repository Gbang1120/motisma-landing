"use client";

import { motion } from "framer-motion";
import { Bot, Trophy, Users } from "lucide-react";
import Card from "@/components/ui/Card";

const pillars = [
  {
    icon: Bot,
    title: "Arbitre IA",
    description:
      "Notre IA supervise ta partie en temps reel, valide les actions et detecte les erreurs.",
    color: "#6BC4A6",
    bg: "#D4F5E6",
  },
  {
    icon: Trophy,
    title: "Classement mondial",
    description:
      "Chaque match fait evoluer ton Elo. Grimpe de Bronze a Master et deviens le meilleur.",
    color: "#F4A261",
    bg: "#FFE4CC",
  },
  {
    icon: Users,
    title: "Ecosysteme competitif",
    description:
      "Tournois, ligues locales, boutiques partenaires. Tout un monde competitif unifie.",
    color: "#9B7FC7",
    bg: "#E8DFF5",
  },
];

export default function SolutionSection() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8 bg-[#FFF8F0]">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714]">
            La solution{" "}
            <span className="text-[#9B7FC7]">Motisma</span>
          </h2>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3">
          {pillars.map((pillar, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
            >
              <Card hover className="text-center p-8 h-full">
                <div
                  className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-lg"
                  style={{ backgroundColor: pillar.bg }}
                >
                  <pillar.icon
                    size={32}
                    style={{ color: pillar.color }}
                  />
                </div>
                <h3 className="text-xl font-bold mb-3 text-[#1A1714]">{pillar.title}</h3>
                <p className="text-[#7A7268] leading-relaxed">
                  {pillar.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
