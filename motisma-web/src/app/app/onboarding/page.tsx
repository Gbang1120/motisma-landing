"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

const steps = ["Profil", "Preferences", "Pret !"];

export default function OnboardingPage() {
  const { user } = useUser();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    username: "",
    display_name: "",
    country_code: "CH",
    city: "",
    preferred_language: "fr",
    player_type: "casual",
  });

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleComplete() {
    if (!user) return;
    setSaving(true);

    const supabase = createClient();
    await supabase
      .from("profiles")
      .update({
        username: form.username.trim(),
        display_name: form.display_name || form.username,
        country_code: form.country_code,
        city: form.city || null,
        preferred_language: form.preferred_language,
        player_type: form.player_type,
        onboarding_completed: true,
      })
      .eq("user_id", user.id);

    setSaving(false);
    router.push("/app");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Bienvenue sur Motisma !</h1>
          <p className="mt-2 text-[#7A7268]">Configure ton profil en 2 minutes</p>
        </div>

        {/* Progress bar */}
        <div className="flex gap-2">
          {steps.map((s, i) => (
            <div key={s} className="flex-1">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  i <= step ? "bg-[#9B7FC7]" : "bg-[#E8E4DF]"
                }`}
              />
              <p className={`text-xs mt-1 ${i <= step ? "text-[#9B7FC7]" : "text-[#7A7268]"}`}>
                {s}
              </p>
            </div>
          ))}
        </div>

        {/* Step 0: Profile */}
        {step === 0 && (
          <Card className="p-6 space-y-4">
            <Input
              label="Pseudo (unique)"
              placeholder="AshKetchum42"
              value={form.username}
              onChange={(e) => updateField("username", e.target.value)}
              required
            />
            <Input
              label="Nom d'affichage"
              placeholder="Ash"
              value={form.display_name}
              onChange={(e) => updateField("display_name", e.target.value)}
            />
            <Input
              label="Ville"
              placeholder="Geneve"
              value={form.city}
              onChange={(e) => updateField("city", e.target.value)}
            />
            <Button
              className="w-full"
              onClick={() => setStep(1)}
              disabled={!form.username.trim()}
            >
              Suivant
            </Button>
          </Card>
        )}

        {/* Step 1: Preferences */}
        {step === 1 && (
          <Card className="p-6 space-y-4">
            <Select
              label="Pays"
              value={form.country_code}
              onChange={(e) => updateField("country_code", e.target.value)}
              options={[
                { value: "CH", label: "Suisse" },
                { value: "FR", label: "France" },
                { value: "BE", label: "Belgique" },
                { value: "CA", label: "Canada" },
                { value: "DE", label: "Allemagne" },
                { value: "US", label: "Etats-Unis" },
                { value: "JP", label: "Japon" },
              ]}
            />
            <Select
              label="Langue"
              value={form.preferred_language}
              onChange={(e) => updateField("preferred_language", e.target.value)}
              options={[
                { value: "fr", label: "Francais" },
                { value: "en", label: "English" },
              ]}
            />
            <Select
              label="Type de joueur"
              value={form.player_type}
              onChange={(e) => updateField("player_type", e.target.value)}
              options={[
                { value: "casual", label: "Casual — je joue pour le fun" },
                { value: "competitive", label: "Competitif — je vise le top" },
                { value: "collector", label: "Collectionneur — j'aime les cartes" },
              ]}
            />
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setStep(0)} className="flex-1">
                Retour
              </Button>
              <Button onClick={() => setStep(2)} className="flex-1">
                Suivant
              </Button>
            </div>
          </Card>
        )}

        {/* Step 2: Ready */}
        {step === 2 && (
          <Card className="p-6 space-y-4 text-center">
            <div className="text-5xl">⚡</div>
            <h2 className="text-xl font-bold">Tu es pret !</h2>
            <p className="text-[#7A7268] text-sm">
              Ton profil est configure. Tu peux maintenant creer un deck et lancer ton premier match.
            </p>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">
                Retour
              </Button>
              <Button onClick={handleComplete} loading={saving} className="flex-1">
                Commencer
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
