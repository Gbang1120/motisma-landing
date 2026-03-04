"use client";

import { motion } from "framer-motion";
import {
  Trophy,
  Bot,
  ScanLine,
  User,
  History,
  Shield,
  Globe,
  Users,
  Tv,
  Radio,
} from "lucide-react";

const features = [
  { icon: Trophy, label: "Classement Elo mondial" },
  { icon: Bot, label: "Arbitrage IA en temps reel" },
  { icon: ScanLine, label: "Scan de deck automatique" },
  { icon: User, label: "Profil joueur public" },
  { icon: History, label: "Historique de matchs" },
  { icon: Shield, label: "Anti-triche integre" },
  { icon: Tv, label: "Stream Twitch & Kick" },
  { icon: Radio, label: "Overlay IA en direct" },
  { icon: Globe, label: "Multilingue (FR, EN)" },
  { icon: Users, label: "Tournois et ligues" },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};

export default function FeaturesGrid() {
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
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714]">Fonctionnalites</h2>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-6"
        >
          {features.map((feature, i) => (
            <motion.div
              key={i}
              variants={item}
              whileHover={{ y: -4 }}
              className="flex flex-col items-center gap-3 rounded-lg border border-[#E8E4DF] bg-white p-6 text-center pixel-shadow transition-all pixel-shadow-hover"
            >
              <feature.icon size={28} className="text-[#6BC4A6]" />
              <span className="text-sm font-medium text-[#1A1714]">
                {feature.label}
              </span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
