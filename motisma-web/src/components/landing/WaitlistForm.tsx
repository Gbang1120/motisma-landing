"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, CheckCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { createClient } from "@/lib/supabase/client";

export default function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [format, setFormat] = useState("standard");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: dbError } = await supabase.from("waitlist").insert({
        email,
        city: city || null,
        preferred_format: format,
        preferred_language: "fr",
      });

      if (dbError) {
        if (dbError.code === "23505") {
          setError("Cet email est deja inscrit !");
        } else {
          setError("Une erreur est survenue. Reessaie.");
        }
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Une erreur est survenue. Reessaie.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <section id="waitlist" className="px-4 py-24 sm:px-6 lg:px-8 bg-[#F5EDE3]">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-auto max-w-md text-center"
        >
          <CheckCircle size={48} className="text-[#6BC4A6] mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-2 text-[#1A1714]">Tu es inscrit !</h3>
          <p className="text-[#7A7268]">
            On te contacte bientot. Rejoins le Discord en attendant !
          </p>
        </motion.div>
      </section>
    );
  }

  return (
    <section id="waitlist" className="px-4 py-24 sm:px-6 lg:px-8 bg-[#F5EDE3]">
      <div className="mx-auto max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1A1714]">
            Rejoins l&apos;arene
          </h2>
          <p className="mt-4 text-[#7A7268]">
            Inscris-toi pour etre parmi les premiers a tester Motisma.
          </p>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-4"
        >
          <Input
            type="email"
            placeholder="ton@email.com"
            label="Ton email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="text"
            placeholder="Geneve, Paris, London..."
            label="Ta ville"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <Select
            label="Format prefere"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            options={[
              { value: "standard", label: "Standard" },
              { value: "expanded", label: "Expanded" },
              { value: "glc", label: "GLC" },
            ]}
          />

          {error && (
            <p className="text-sm text-red-500 text-center">{error}</p>
          )}

          <Button type="submit" loading={loading} className="w-full">
            <Send size={16} />
            Je m&apos;inscris
          </Button>
        </motion.form>
      </div>
    </section>
  );
}
