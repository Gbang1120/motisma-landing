"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Zap, Crown, Loader2 } from "lucide-react";
import Button from "@/components/ui/Button";

const plans = [
  {
    key: "free" as const,
    name: "Gratuit",
    price: "0",
    description: "Pour decouvrir et jouer en casual",
    icon: Zap,
    color: "#6BC4A6",
    bg: "#D4F5E6",
    features: [
      "Matchs illimites (casual)",
      "1 deck sauvegarde",
      "Classement Elo public",
      "Historique 30 jours",
      "Scan de deck basique",
    ],
    cta: "Commencer gratuitement",
    popular: false,
    priceId: null,
  },
  {
    key: "pro" as const,
    name: "Pro",
    price: "4.99",
    period: "/mois",
    description: "Pour les joueurs competitifs",
    icon: Crown,
    color: "#9B7FC7",
    bg: "#E8DFF5",
    features: [
      "Tout du Gratuit +",
      "Matchs ranked illimites",
      "Decks illimites",
      "Overlay OBS (Twitch/Kick)",
      "Deck Doctor IA avance",
      "Historique complet",
      "Stats avancees et graphiques",
      "Badge Pro sur le profil",
      "Acces beta prioritaire",
    ],
    cta: "Devenir Pro",
    popular: true,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID || null,
  },
  {
    key: "league" as const,
    name: "Ligue",
    price: "14.99",
    period: "/mois",
    description: "Pour les organisateurs de tournois",
    icon: Crown,
    color: "#F4A261",
    bg: "#FFE4CC",
    features: [
      "Tout du Pro +",
      "Creation de ligues privees",
      "Jusqu'a 128 joueurs",
      "Brackets automatiques",
      "Tableau de bord organisateur",
      "Overlay tournoi personnalise",
      "Support prioritaire",
      "Analytics de ligue",
    ],
    cta: "Creer ma ligue",
    popular: false,
    priceId: process.env.NEXT_PUBLIC_STRIPE_LEAGUE_PRICE_ID || null,
  },
];

export default function Pricing() {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  async function handleSubscribe(planKey: string, priceId: string | null) {
    if (!priceId) {
      // Free plan — redirect to waitlist/register
      window.location.href = "#waitlist";
      return;
    }

    setLoadingPlan(planKey);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
      } else if (data.error) {
        // User not authenticated — redirect to register
        if (res.status === 401) {
          window.location.href = "/auth/register";
        } else {
          alert(data.error);
        }
      }
    } catch {
      alert("Erreur de connexion. Reessaie.");
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <section id="pricing" className="px-4 py-24 sm:px-6 lg:px-8 bg-[#FFF8F0]">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714] mb-4">
            Tarifs simples, pas de surprise
          </h2>
          <p className="text-[#7A7268] max-w-xl mx-auto">
            Commence gratuitement. Passe Pro quand tu es pret a dominer le classement.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className={`relative rounded-lg border bg-white p-6 flex flex-col ${
                plan.popular
                  ? "border-[#9B7FC7] shadow-[4px_4px_0px_#9B7FC7] scale-[1.02]"
                  : "border-[#E8E4DF] pixel-shadow"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-[#9B7FC7] text-white text-xs font-bold px-3 py-1 rounded-full">
                    Populaire
                  </span>
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: plan.bg, color: plan.color }}
                >
                  <plan.icon size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-[#1A1714]">{plan.name}</h3>
                  <p className="text-xs text-[#7A7268]">{plan.description}</p>
                </div>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-bold text-[#1A1714]">
                  {plan.price === "0" ? "Gratuit" : `${plan.price}€`}
                </span>
                {plan.period && (
                  <span className="text-sm text-[#7A7268]">{plan.period}</span>
                )}
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check
                      size={16}
                      className="mt-0.5 shrink-0"
                      style={{ color: plan.color }}
                    />
                    <span className="text-[#1A1714]">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="w-full"
                variant={plan.popular ? "primary" : "secondary"}
                onClick={() => handleSubscribe(plan.key, plan.priceId)}
                disabled={loadingPlan === plan.key}
              >
                {loadingPlan === plan.key ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : null}
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>

        <p className="text-center text-xs text-[#B8B0A6] mt-8">
          Annulation a tout moment. Pas d&apos;engagement. Paiement securise par Stripe.
        </p>
      </div>
    </section>
  );
}
