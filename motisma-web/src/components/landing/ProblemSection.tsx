"use client";

import { motion } from "framer-motion";
import Card from "@/components/ui/Card";

const stats = [
  {
    value: "90%",
    description: "des parties de Pokemon TCG ne comptent pour rien",
  },
  {
    value: "0",
    description: "classement mondial accessible aux joueurs casuals",
  },
  {
    value: "15 min",
    description: "de trajet minimum pour trouver un adversaire",
  },
];

export default function ProblemSection() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8 bg-[#F5EDE3]">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714]">Le probleme</h2>
          <p className="mt-4 text-[#7A7268] max-w-xl mx-auto">
            Tu joues, tu gagnes, tu progresses... mais personne ne le sait.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Card className="text-center p-8">
                <p className="text-5xl font-bold font-mono text-[#F4A261]">
                  {stat.value}
                </p>
                <p className="mt-4 text-[#7A7268]">{stat.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
