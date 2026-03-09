"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Button from "@/components/ui/Button";
import { useTranslation } from "@/lib/i18n/LocaleContext";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

/* --- Phone Mockup (pure CSS) --- */
function PhoneMockup() {
  return (
    <div
      className="relative mx-auto w-[260px] sm:w-[280px] lg:w-[300px]"
      style={{
        transform: "perspective(1000px) rotateY(-8deg) rotateX(3deg)",
      }}
    >
      {/* Phone frame */}
      <div className="rounded-[2.5rem] border-[6px] border-[#1A1714] bg-[#1A1714] p-1 shadow-2xl shadow-[#1A1714]/20">
        {/* Notch */}
        <div className="absolute top-[6px] left-1/2 -translate-x-1/2 w-24 h-5 bg-[#1A1714] rounded-b-2xl z-10" />

        {/* Screen */}
        <div className="rounded-[2rem] bg-[#FFF8F0] overflow-hidden">
          {/* Status bar */}
          <div className="h-10 bg-[#FFF8F0]" />

          {/* App header */}
          <div className="px-4 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image src="/images/logo.png" alt="" width={20} height={20} />
              <span className="text-xs font-bold text-[#9B7FC7]">Motisma</span>
            </div>
            <div className="w-6 h-6 rounded-full bg-[#E8DFF5]" />
          </div>

          {/* Profile card */}
          <div className="mx-3 mb-3 rounded-lg bg-white border border-[#E8E4DF] p-3" style={{ boxShadow: "3px 3px 0px #E8E4DF" }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#C3B1E1] to-[#9B7FC7] flex items-center justify-center text-white text-xs font-bold">P</div>
              <div>
                <p className="text-xs font-bold text-[#1A1714]">TrainerAsh</p>
                <p className="text-[10px] text-[#7A7268]">Geneve, CH</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-lg font-bold font-mono text-[#F4A261]">1847</p>
                <p className="text-[9px] text-[#7A7268]">Elo</p>
              </div>
              <div className="text-center">
                <span className="inline-block px-2 py-0.5 rounded bg-[#E8DFF5] text-[10px] font-bold text-[#9B7FC7]">Platinum</span>
                <p className="text-[9px] text-[#7A7268] mt-0.5">Rang</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-[#6BC4A6]">73%</p>
                <p className="text-[9px] text-[#7A7268]">Win Rate</p>
              </div>
            </div>
          </div>

          {/* Recent match */}
          <div className="mx-3 mb-3 rounded-lg bg-white border border-[#E8E4DF] p-3" style={{ boxShadow: "3px 3px 0px #E8E4DF" }}>
            <p className="text-[9px] text-[#7A7268] mb-2">Dernier match</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-[#D4F5E6] flex items-center justify-center text-[10px] font-bold text-[#6BC4A6]">W</div>
                <div>
                  <p className="text-[10px] font-medium text-[#1A1714]">vs DarkMaster42</p>
                  <p className="text-[8px] text-[#7A7268]">Charizard ex — il y a 2h</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold text-[#6BC4A6]">+18</span>
            </div>
          </div>

          {/* CTA button */}
          <div className="mx-3 mb-4">
            <div className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#FFCBA4] to-[#F4A261] text-center text-xs font-bold text-white" style={{ boxShadow: "3px 3px 0px #E8E4DF" }}>
              Lancer un duel
            </div>
          </div>

          {/* Bottom nav */}
          <div className="flex items-center justify-around py-2 border-t border-[#E8E4DF]">
            {["🏠", "⚔️", "🏆", "👤"].map((icon, i) => (
              <div key={i} className={`text-sm ${i === 0 ? "opacity-100" : "opacity-40"}`}>{icon}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const { t } = useTranslation();
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#FFF8F0] via-[#D4F5E6]/30 to-[#E8DFF5]/30 min-h-screen flex flex-col">
      {/* Main content */}
      <div className="flex-1 flex items-center px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <div className="mx-auto max-w-7xl w-full grid lg:grid-cols-[55%_45%] gap-12 lg:gap-8 items-center">

          {/* LEFT — Text */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
          >
            <motion.div variants={item} className="mb-6 inline-flex items-center gap-2 rounded-lg border border-[#C3B1E1]/40 bg-[#E8DFF5] px-4 py-1.5">
              <span className="text-sm">⚡</span>
              <span className="text-sm text-[#9B7FC7] font-medium">
                {t("hero.badge")}
              </span>
            </motion.div>

            <motion.h1
              variants={item}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-[#1A1714] uppercase"
            >
              {t("hero.title")}{" "}
              <span className="text-[#F4A261]">{t("hero.title_highlight")}</span>{" "}
              {t("hero.title_suffix")}
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-6 text-lg text-[#7A7268] max-w-lg leading-relaxed"
            >
              {t("hero.subtitle")}
            </motion.p>

            <motion.div
              variants={item}
              className="mt-8 flex flex-col sm:flex-row items-start gap-4"
            >
              <a href="#waitlist">
                <Button size="lg">
                  {t("hero.cta_waitlist")}
                  <ArrowRight size={18} />
                </Button>
              </a>
              <a href="#how-it-works">
                <Button variant="secondary" size="lg">
                  {t("hero.cta_learn")}
                  <ChevronDown size={18} />
                </Button>
              </a>
            </motion.div>

            <motion.p
              variants={item}
              className="mt-6 text-xs text-[#7A7268]"
            >
              Gratuit &bull; iOS &amp; Android &bull; 15,000+ cartes reconnues
            </motion.p>
          </motion.div>

          {/* RIGHT — Phone + Rotom */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" as const }}
            className="relative flex justify-center lg:justify-end"
          >
            {/* Phone + Rotom side by side */}
            <div className="relative lg:translate-y-8 flex items-center gap-0">
              {/* Rotom mascot — 2x large, next to phone */}
              <motion.div
                className="hidden md:block z-20 -mr-8 lg:-mr-12"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" as const }}
              >
                <Image
                  src="/images/rotom.png"
                  alt="Motisma - Rotom"
                  width={224}
                  height={224}
                  className="drop-shadow-2xl w-44 h-44 lg:w-56 lg:h-56"
                />
              </motion.div>

              {/* Mobile Rotom (above phone) */}
              <motion.div
                className="absolute -top-20 left-1/2 -translate-x-1/2 z-20 md:hidden"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" as const }}
              >
                <Image
                  src="/images/rotom.png"
                  alt="Motisma - Rotom"
                  width={96}
                  height={96}
                  className="drop-shadow-xl"
                />
              </motion.div>

              <PhoneMockup />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Stats counter band */}
      <StatsCounterBand />
    </section>
  );
}

/* --- Stats Counter Band --- */
function StatsCounterBand() {
  const stats = [
    { icon: "🎴", value: 15000, suffix: "+", label: "cartes reconnues" },
    { icon: "⚔️", value: 50000, suffix: "+", label: "duels arbitres" },
    { icon: "🌍", value: 12, suffix: "", label: "pays" },
    { icon: "🏆", value: 0, suffix: "", label: "Classement Elo live", isText: true },
  ];

  return (
    <div className="border-t border-[#E8E4DF] bg-white/80 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="flex items-center gap-3"
            >
              <span className="text-2xl">{stat.icon}</span>
              <div>
                {stat.isText ? (
                  <p className="text-sm font-bold text-[#1A1714]">{stat.label}</p>
                ) : (
                  <>
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                    <p className="text-xs text-[#7A7268]">{stat.label}</p>
                  </>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* --- Animated Counter --- */
function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  return (
    <motion.p
      className="text-lg font-bold font-mono text-[#1A1714]"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      <CountUp target={value} />{suffix}
    </motion.p>
  );
}

function CountUp({ target }: { target: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 1500;
          const steps = 60;
          const increment = target / steps;
          let current = 0;
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              setCount(target);
              clearInterval(timer);
            } else {
              setCount(Math.floor(current));
            }
          }, duration / steps);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{count.toLocaleString("fr-FR")}</span>;
}

