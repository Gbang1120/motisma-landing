"use client";

import { motion } from "framer-motion";
import { Tv, Radio, Users, Eye, Zap, MessageSquare } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

const platforms = [
  {
    name: "Twitch",
    icon: Tv,
    color: "#9146FF",
    bg: "#F3EEFF",
    description: "Stream tes duels en direct sur Twitch avec overlay Motisma integre.",
    features: ["Overlay Elo & rang en temps reel", "Commandes chat (!deck, !stats, !elo)", "Alertes de victoire/defaite"],
  },
  {
    name: "Kick",
    icon: Radio,
    color: "#53FC18",
    bg: "#EDFCE5",
    description: "Compatible Kick — diffuse tes matchs avec les memes outils.",
    features: ["Widget de score en direct", "Integration chat", "Clips automatiques des moments cles"],
  },
  {
    name: "Discord",
    icon: MessageSquare,
    color: "#5865F2",
    bg: "#EEF0FF",
    description: "Rejoins la communaute, trouve des adversaires et organise des tournois.",
    features: ["Bot de matchmaking /duel", "Classement serveur en temps reel", "Notifications de tournois"],
  },
];

const liveFeatures = [
  {
    icon: Eye,
    title: "Duels streames",
    desc: "Lance un duel et stream-le en un clic. L'IA arbitre pendant que tes viewers regardent.",
  },
  {
    icon: Zap,
    title: "Overlay automatique",
    desc: "Elo, rang, deck joue, historique — tout s'affiche en overlay sur ton stream.",
  },
  {
    icon: Users,
    title: "Defis viewers",
    desc: "Tes viewers te defient directement via le chat. Accepte, joue, streame.",
  },
];

export default function StreamingSection() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8 bg-[#FFF8F0]">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-lg bg-[#FFE4CC] px-4 py-1.5 mb-4">
            <Tv size={16} className="text-[#F4A261]" />
            <span className="text-sm font-medium text-[#F4A261]">Stream & Community</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714]">
            Joue. Streame. <span className="text-[#9B7FC7]">Domine.</span>
          </h2>
          <p className="mt-4 text-[#7A7268] max-w-2xl mx-auto">
            Motisma transforme chaque duel en contenu. Stream tes parties sur Twitch ou Kick avec un overlay IA en temps reel, et retrouve ta communaute sur Discord.
          </p>
        </motion.div>

        {/* Live features */}
        <div className="grid gap-6 md:grid-cols-3 mb-16">
          {liveFeatures.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <Card className="text-center p-6 h-full">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#FFE4CC]">
                  <f.icon size={24} className="text-[#F4A261]" />
                </div>
                <h3 className="font-bold text-[#1A1714] mb-2">{f.title}</h3>
                <p className="text-sm text-[#7A7268]">{f.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Platform cards */}
        <div className="grid gap-6 lg:grid-cols-3">
          {platforms.map((platform, i) => (
            <motion.div
              key={platform.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
            >
              <Card hover className="p-6 h-full">
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-lg"
                    style={{ backgroundColor: platform.bg }}
                  >
                    <platform.icon size={22} style={{ color: platform.color }} />
                  </div>
                  <h3 className="text-lg font-bold text-[#1A1714]">{platform.name}</h3>
                </div>
                <p className="text-sm text-[#7A7268] mb-4">{platform.description}</p>
                <ul className="space-y-2">
                  {platform.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm">
                      <span className="mt-0.5 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: platform.color }} />
                      <span className="text-[#1A1714]">{feat}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 text-center"
        >
          <p className="text-[#7A7268] mb-4">
            Pret a devenir le prochain streamer Pokemon TCG competitif ?
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="#waitlist">
              <Button>Rejoindre la beta</Button>
            </a>
            <a href="https://discord.gg/motisma" target="_blank" rel="noopener noreferrer">
              <Button variant="secondary">
                <MessageSquare size={16} />
                Rejoindre le Discord
              </Button>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
