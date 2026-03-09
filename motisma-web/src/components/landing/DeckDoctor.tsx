"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Mic, MicOff, Search, Volume2, VolumeX, Stethoscope, Loader2 } from "lucide-react";
import Button from "@/components/ui/Button";

// --- Types ---
interface Composition {
  pokemon: number;
  trainers: number;
  energy: number;
  score: number;
  verdict: string;
}

interface MatchupEntry {
  opponent: string;
  type: string;
  winrate: number;
  meta_share: number;
  why: string;
}

interface Recommendation {
  priority: "haute" | "moyenne" | "basse";
  title: string;
  explanation: string;
  add: string[];
  remove: string[];
}

interface DeckAnalysis {
  deck_name: string;
  card_count: number;
  is_legal: boolean;
  composition: Composition;
  types: {
    present: Record<string, number>;
    dominant: string;
    weaknesses: string[];
    strengths: string[];
    score: number;
  };
  matchups: MatchupEntry[];
  recommendations: Recommendation[];
  score: number;
  verdict: string;
  voice_summary: string;
}

// --- Example decks ---
const EXAMPLE_DECKS = [
  {
    name: "Charizard ex",
    list: `4 Charmander OBF 26
3 Charmeleon OBF 27
3 Charizard ex OBF 125
2 Pidgey OBF 162
2 Pidgeot ex OBF 164
1 Manaphy BRS 41
1 Lumineon V BRS 40
4 Rare Candy SVI 191
4 Ultra Ball SVI 196
4 Battle VIP Pass FST 225
2 Super Rod PAL 188
2 Pal Pad SVI 182
1 Counter Catcher PAR 160
3 Boss's Orders PAL 172
3 Arven SVI 166
2 Professor's Research SVI 189
1 Iono PAL 185
3 Magma Basin BRS 144
12 Fire Energy SVE 2`,
  },
  {
    name: "Gardevoir ex",
    list: `4 Ralts SVI 67
3 Kirlia SVI 68
2 Gardevoir ex SVI 86
1 Gardevoir CRE 61
2 Drifloon SIT 89
2 Drifblim SIT 90
1 Manaphy BRS 41
1 Radiant Greninja ASR 46
1 Zacian V BRS 138
4 Level Ball BST 129
4 Battle VIP Pass FST 225
3 Rare Candy SVI 191
2 Ultra Ball SVI 196
2 Super Rod PAL 188
1 Pal Pad SVI 182
3 Iono PAL 185
3 Boss's Orders PAL 172
2 Professor's Research SVI 189
2 Judge SVI 176
1 Worker SIT 167
14 Psychic Energy SVE 5`,
  },
  {
    name: "Miraidon ex",
    list: `3 Miraidon ex SVI 81
2 Raikou V BRS 48
2 Flaaffy EVS 55
2 Mareep EVS 54
1 Raichu V BRS 45
1 Zeraora VSTAR CRZ 32
1 Manaphy BRS 41
1 Lumineon V BRS 40
4 Electric Generator SVI 170
4 Ultra Ball SVI 196
4 Battle VIP Pass FST 225
3 Nest Ball SVI 181
2 Switch Cart ASR 154
2 Forest Seal Stone SIT 156
1 Air Balloon SSH 156
3 Boss's Orders PAL 172
2 Professor's Research SVI 189
2 Iono PAL 185
2 Judge SVI 176
12 Lightning Energy SVE 4`,
  },
];

export default function DeckDoctor() {
  const [decklist, setDecklist] = useState("");
  const [analysis, setAnalysis] = useState<DeckAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"types" | "matchups" | "reco">("types");
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [scanning, setScanning] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // --- Voice input ---
  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Ton navigateur ne supporte pas la reconnaissance vocale.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "fr-FR";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setDecklist((prev) => {
        const lines = transcript
          .replace(/virgule/gi, ",")
          .replace(/point/gi, ".")
          .split(/[,.]/)
          .map((l) => l.trim())
          .filter(Boolean)
          .join("\n");
        return prev ? prev + "\n" + lines : lines;
      });
    };

    recognition.onerror = () => {
      setIsListening(false);
      setError("Erreur micro. Verifie les permissions.");
    };

    recognition.onend = () => setIsListening(false);

    recognition.start();
    recognitionRef.current = recognition;
    setIsListening(true);
    setError(null);
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  // --- Camera scan ---
  const handleImageCapture = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input so same file can be re-selected
    e.target.value = "";

    if (!file.type.startsWith("image/")) {
      setError("Le fichier doit etre une image (JPEG, PNG, etc.).");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image trop volumineuse (max 10 Mo).");
      return;
    }

    setScanning(true);
    setError(null);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error("Impossible de lire le fichier"));
        reader.readAsDataURL(file);
      });

      const res = await fetch("/api/deck-doctor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64 }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erreur lors du scan");
      }

      const data = await res.json();
      if (data.scanned_decklist) {
        setDecklist((prev) => prev ? prev + "\n" + data.scanned_decklist : data.scanned_decklist);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors du scan photo");
    } finally {
      setScanning(false);
    }
  }, []);

  // --- Voice output ---
  const speakSummary = useCallback((text: string) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-FR";
    utterance.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const frVoice = voices.find((v) => v.lang.startsWith("fr"));
    if (frVoice) utterance.voice = frVoice;
    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled]);

  // --- Analyze ---
  async function handleAnalyze() {
    if (!decklist.trim()) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const res = await fetch("/api/deck-doctor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decklist: decklist.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erreur lors de l'analyse");
      }

      const data: DeckAnalysis = await res.json();
      setAnalysis(data);
      setActiveTab("types");

      if (data.voice_summary) {
        speakSummary(data.voice_summary);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  // --- Score ring ---
  function ScoreRing({ score, size = 120 }: { score: number; size?: number }) {
    const radius = (size - 12) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    return (
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} stroke="#E8E4DF" strokeWidth="8" fill="none" />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#6BC4A6"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" as const }}
            strokeDasharray={circumference}
          />
        </svg>
        <span className="absolute text-3xl font-bold text-[#1A1714]">{score}</span>
      </div>
    );
  }

  // --- Matchup bar color ---
  function getMatchupColor(winrate: number) {
    if (winrate >= 55) return "#6BC4A6";
    if (winrate >= 45) return "#F4A261";
    return "#E76F6F";
  }

  // --- Priority color ---
  function getPriorityColor(p: string) {
    if (p === "haute") return "#E76F6F";
    if (p === "moyenne") return "#F4A261";
    return "#6BC4A6";
  }

  const tabs = [
    { key: "types" as const, label: "Types & Faiblesses" },
    { key: "matchups" as const, label: "Matchups Meta" },
    { key: "reco" as const, label: "Recommandations" },
  ];

  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8 bg-[#F5EDE3]">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 rounded-lg bg-[#D4F5E6] px-4 py-1.5 mb-4">
            <Stethoscope size={16} className="text-[#6BC4A6]" />
            <span className="text-sm font-medium text-[#6BC4A6]">Outil gratuit</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714]">Deck Doctor</h2>
          <p className="mt-4 text-[#7A7268] max-w-xl mx-auto">
            Colle ta decklist, dicte-la au micro ou prends ton deck en photo — recois un diagnostic complet : score, faiblesses, matchups meta et recommandations.
          </p>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* LEFT — Input */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-4"
          >
            <div className="relative">
              <textarea
                value={decklist}
                onChange={(e) => setDecklist(e.target.value)}
                placeholder={"4 Charizard ex OBF 125\n3 Charmeleon OBF 27\n4 Charmander OBF 26\n12 Fire Energy SVE 2\n..."}
                className="w-full h-64 rounded-lg border border-[#E8E4DF] bg-white px-4 py-3 font-mono text-sm text-[#1A1714] placeholder:text-[#B8B0A6] focus:border-[#A8E6CF] focus:outline-none focus:ring-1 focus:ring-[#A8E6CF]/50 resize-none pixel-shadow"
              />
              <div className="absolute top-3 right-3 flex gap-1.5">
                {/* Camera scan button */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleImageCapture}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={scanning}
                  className={`p-2 rounded-full transition-all cursor-pointer ${
                    scanning
                      ? "bg-[#6BC4A6] text-white animate-pulse"
                      : "bg-[#D4F5E6] text-[#6BC4A6] hover:bg-[#6BC4A6] hover:text-white"
                  }`}
                  title="Scanner ton deck avec l'appareil photo"
                >
                  {scanning ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
                </button>

                {/* Mic button */}
                <button
                  onClick={isListening ? stopListening : startListening}
                  className={`p-2 rounded-full transition-all cursor-pointer ${
                    isListening
                      ? "bg-[#C3B1E1] text-white animate-pulse"
                      : "bg-[#E8DFF5] text-[#9B7FC7] hover:bg-[#C3B1E1] hover:text-white"
                  }`}
                  title={isListening ? "Arreter l'ecoute" : "Dicter ta decklist"}
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              </div>
            </div>

            {/* Example decks */}
            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-[#7A7268] self-center">Exemples :</span>
              {EXAMPLE_DECKS.map((deck) => (
                <button
                  key={deck.name}
                  onClick={() => setDecklist(deck.list)}
                  className="px-3 py-1 rounded-lg bg-[#E8DFF5] text-[#9B7FC7] text-xs font-medium hover:bg-[#C3B1E1] hover:text-white transition-colors cursor-pointer"
                >
                  {deck.name}
                </button>
              ))}
            </div>

            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}

            <Button
              onClick={handleAnalyze}
              loading={loading}
              disabled={!decklist.trim()}
              className="w-full"
            >
              <Search size={16} />
              Diagnostiquer mon deck
            </Button>
          </motion.div>

          {/* RIGHT — Results */}
          <AnimatePresence mode="wait">
            {analysis ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.5 }}
                className="space-y-4"
              >
                {/* Top: Score + mini scores */}
                <div className="rounded-lg border border-[#E8E4DF] bg-white p-6 pixel-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-[#1A1714]">{analysis.deck_name}</h3>
                    <button
                      onClick={() => setVoiceEnabled(!voiceEnabled)}
                      className="p-2 rounded-lg hover:bg-[#F5EDE3] transition-colors cursor-pointer"
                      title={voiceEnabled ? "Desactiver la voix" : "Activer la voix"}
                    >
                      {voiceEnabled ? (
                        <Volume2 size={18} className="text-[#9B7FC7]" />
                      ) : (
                        <VolumeX size={18} className="text-[#7A7268]" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-6">
                    <ScoreRing score={analysis.score} />
                    <div className="flex-1 space-y-2">
                      {[
                        { label: "Structure", score: analysis.composition.score },
                        { label: "Types", score: analysis.types.score },
                        { label: "Meta", score: Math.round(analysis.matchups.reduce((a, m) => a + m.winrate, 0) / Math.max(analysis.matchups.length, 1)) },
                      ].map((s) => (
                        <div key={s.label} className="flex items-center gap-3">
                          <span className="text-xs text-[#7A7268] w-16">{s.label}</span>
                          <div className="flex-1 h-2 bg-[#E8E4DF] rounded-full overflow-hidden">
                            <motion.div
                              className="h-full rounded-full bg-[#6BC4A6]"
                              initial={{ width: 0 }}
                              animate={{ width: `${s.score}%` }}
                              transition={{ duration: 1, ease: "easeOut" as const }}
                            />
                          </div>
                          <span className="text-xs font-mono font-bold text-[#1A1714] w-8">{s.score}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Composition counters */}
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    {[
                      { label: "Pokemon", count: analysis.composition.pokemon, ideal: [12, 20] },
                      { label: "Trainers", count: analysis.composition.trainers, ideal: [25, 35] },
                      { label: "Energies", count: analysis.composition.energy, ideal: [8, 16] },
                    ].map((c) => {
                      const ok = c.count >= c.ideal[0] && c.count <= c.ideal[1];
                      return (
                        <div key={c.label} className={`text-center p-3 rounded-lg border ${ok ? "border-[#A8E6CF] bg-[#D4F5E6]" : "border-[#E76F6F]/30 bg-red-50"}`}>
                          <p className={`text-2xl font-bold font-mono ${ok ? "text-[#6BC4A6]" : "text-[#E76F6F]"}`}>{c.count}</p>
                          <p className="text-xs text-[#7A7268]">{c.label}</p>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-sm text-[#7A7268] mt-3 italic">{analysis.verdict}</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 bg-[#E8E4DF] rounded-lg p-1">
                  {tabs.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`flex-1 px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        activeTab === tab.key
                          ? "bg-white text-[#1A1714] pixel-shadow"
                          : "text-[#7A7268] hover:text-[#1A1714]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab content */}
                <div className="rounded-lg border border-[#E8E4DF] bg-white p-5 pixel-shadow min-h-[200px]">
                  {activeTab === "types" && (
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs text-[#7A7268] mb-2">Types presents</p>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(analysis.types.present).map(([type, count]) => (
                            <span key={type} className="px-3 py-1 rounded-lg bg-[#D4F5E6] text-[#6BC4A6] text-xs font-medium">
                              {type} ({count as number})
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-[#7A7268] mb-2">Points forts</p>
                          {analysis.types.strengths.map((s) => (
                            <p key={s} className="text-sm text-[#6BC4A6]">+ {s}</p>
                          ))}
                        </div>
                        <div>
                          <p className="text-xs text-[#7A7268] mb-2">Vulnerabilites</p>
                          {analysis.types.weaknesses.map((w) => (
                            <p key={w} className="text-sm text-[#E76F6F]">- {w}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === "matchups" && (
                    <div className="space-y-3">
                      {analysis.matchups.map((m) => (
                        <div key={m.opponent}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-[#1A1714]">{m.opponent}</span>
                            <span className="text-xs font-mono font-bold" style={{ color: getMatchupColor(m.winrate) }}>
                              {m.winrate}%
                            </span>
                          </div>
                          <div className="h-3 bg-[#E8E4DF] rounded-full overflow-hidden">
                            <motion.div
                              className="h-full rounded-full"
                              style={{ backgroundColor: getMatchupColor(m.winrate) }}
                              initial={{ width: 0 }}
                              animate={{ width: `${m.winrate}%` }}
                              transition={{ duration: 0.8, ease: "easeOut" as const }}
                            />
                          </div>
                          <p className="text-xs text-[#7A7268] mt-1">{m.why}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === "reco" && (
                    <div className="space-y-3">
                      {analysis.recommendations.map((r, i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-[#E8E4DF] p-4"
                          style={{ borderLeftWidth: 4, borderLeftColor: getPriorityColor(r.priority) }}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className="px-2 py-0.5 rounded text-xs font-medium text-white"
                              style={{ backgroundColor: getPriorityColor(r.priority) }}
                            >
                              {r.priority}
                            </span>
                            <span className="font-medium text-sm text-[#1A1714]">{r.title}</span>
                          </div>
                          <p className="text-xs text-[#7A7268] mb-2">{r.explanation}</p>
                          {r.add.length > 0 && (
                            <p className="text-xs text-[#6BC4A6]">+ Ajouter : {r.add.join(", ")}</p>
                          )}
                          {r.remove.length > 0 && (
                            <p className="text-xs text-[#E76F6F]">- Retirer : {r.remove.join(", ")}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* CTA */}
                <div className="text-center p-4 rounded-lg bg-[#E8DFF5] border border-[#C3B1E1]">
                  <p className="text-sm text-[#9B7FC7] mb-2">
                    Envie de tester ce deck en vrai duel ?
                  </p>
                  <a href="#waitlist">
                    <Button size="sm">Rejoindre Motisma</Button>
                  </a>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center rounded-lg border-2 border-dashed border-[#E8E4DF] bg-white/50 min-h-[400px]"
              >
                <div className="text-center px-8">
                  <Stethoscope size={48} className="text-[#E8E4DF] mx-auto mb-4" />
                  <p className="text-[#7A7268]">
                    Colle ta decklist, prends une photo de tes cartes ou dicte-la au micro, puis clique sur &quot;Diagnostiquer&quot;.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
