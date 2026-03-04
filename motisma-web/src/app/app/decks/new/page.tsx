"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewDeckPage() {
  const { user } = useUser();
  const router = useRouter();
  const [deckName, setDeckName] = useState("");
  const [format, setFormat] = useState("standard");
  const [archetype, setArchetype] = useState("");
  const [deckListText, setDeckListText] = useState("");
  const [loading, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function parseDeckList(text: string) {
    const lines = text.trim().split("\n").filter(Boolean);
    const cards: { card_id: string; name: string; quantity: number }[] = [];
    let total = 0;

    for (const line of lines) {
      // Parse format: "4 Charizard ex SV3 54" or "4 Charizard ex"
      const match = line.match(/^(\d+)\s+(.+?)(?:\s+([A-Z0-9]+)\s+(\d+))?$/);
      if (match) {
        const quantity = parseInt(match[1]);
        const name = match[2].trim();
        const setId = match[3] || "";
        const number = match[4] || "";
        const cardId = setId && number ? `${setId}-${number}` : name.toLowerCase().replace(/\s+/g, "-");

        cards.push({ card_id: cardId, name, quantity });
        total += quantity;
      }
    }

    return { cards, total };
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setError(null);
    const { cards, total } = parseDeckList(deckListText);

    if (cards.length === 0) {
      setError("La liste de deck est vide ou invalide.");
      return;
    }

    setSaving(true);

    const supabase = createClient();
    const { data, error: dbError } = await supabase
      .from("decks")
      .insert({
        user_id: user.id,
        deck_name: deckName,
        format,
        archetype: archetype || null,
        deck_list: cards,
        total_cards: total,
      })
      .select()
      .single();

    if (dbError) {
      setError(dbError.message);
      setSaving(false);
    } else {
      router.push(`/app/decks/${data.id}`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/app/decks">
          <Button variant="ghost" size="sm">
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Nouveau deck</h1>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-4 max-w-lg">
          <Input
            label="Nom du deck"
            placeholder="Mon deck Charizard"
            value={deckName}
            onChange={(e) => setDeckName(e.target.value)}
            required
          />

          <Select
            label="Format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            options={[
              { value: "standard", label: "Standard" },
              { value: "expanded", label: "Expanded" },
              { value: "glc", label: "GLC" },
            ]}
          />

          <Input
            label="Archetype (optionnel)"
            placeholder="Charizard ex, Lost Box, Lugia VSTAR..."
            value={archetype}
            onChange={(e) => setArchetype(e.target.value)}
          />

          <div>
            <label className="block text-sm font-medium text-[#7A7268] mb-1.5">
              Liste de deck
            </label>
            <textarea
              className="w-full rounded-xl border border-[#E8E4DF] bg-[white] px-4 py-3 text-[#1A1714] placeholder:text-[#B8B0A6] focus:border-[#9B7FC7] focus:outline-none focus:ring-1 focus:ring-[#9B7FC7]/50 min-h-[300px] font-mono text-sm"
              placeholder={`4 Charizard ex SV3 54\n3 Charmander SV3 27\n4 Rare Candy SV1 191\n4 Professor's Research SV1 189\n...`}
              value={deckListText}
              onChange={(e) => setDeckListText(e.target.value)}
              required
            />
            <p className="mt-1 text-xs text-[#B8B0A6]">
              Format: quantite nom [set numero]. Une carte par ligne.
            </p>
          </div>

          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}

          <div className="flex gap-3">
            <Button type="submit" loading={loading}>
              Enregistrer le deck
            </Button>
            <Link href="/app/decks">
              <Button variant="ghost">Annuler</Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
