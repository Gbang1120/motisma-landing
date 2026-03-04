"use client";

import { motion } from "framer-motion";
import { RANK_COLORS } from "@/lib/constants";

const ranks = [
  { name: "Bronze", elo: "0 - 1199", color: RANK_COLORS.Bronze },
  { name: "Silver", elo: "1200 - 1399", color: RANK_COLORS.Silver },
  { name: "Gold", elo: "1400 - 1599", color: RANK_COLORS.Gold },
  { name: "Platinum", elo: "1600 - 1799", color: RANK_COLORS.Platinum },
  { name: "Diamond", elo: "1800 - 1999", color: RANK_COLORS.Diamond },
  { name: "Master", elo: "2000+", color: RANK_COLORS.Master },
];

export default function RankShowcase() {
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
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714]">
            Systeme de rangs
          </h2>
          <p className="mt-4 text-[#7A7268]">
            Grimpe l&apos;echelle et prouve ta valeur
          </p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
          {ranks.map((rank, i) => (
            <motion.div
              key={rank.name}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              whileHover={{ scale: 1.1, y: -8 }}
              className="flex flex-col items-center gap-3 cursor-default"
            >
              <motion.div
                className="flex h-20 w-20 items-center justify-center rounded-lg border-3 font-bold text-lg bg-white pixel-shadow"
                style={{
                  borderColor: rank.color,
                  color: rank.color,
                }}
                animate={
                  rank.name === "Master"
                    ? { boxShadow: [`4px 4px 0px ${rank.color}40`, `4px 4px 8px ${rank.color}80`, `4px 4px 0px ${rank.color}40`] }
                    : undefined
                }
                transition={
                  rank.name === "Master"
                    ? { duration: 2, repeat: Infinity, ease: "easeInOut" as const }
                    : undefined
                }
              >
                {rank.name[0]}
              </motion.div>
              <div className="text-center">
                <p className="font-bold text-sm" style={{ color: rank.color }}>
                  {rank.name}
                </p>
                <p className="text-xs text-[#7A7268] font-mono">{rank.elo}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
