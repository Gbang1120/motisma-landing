"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Deck } from "@/types";

export default function JoinMatchPage() {
  const { user } = useUser();
  const router = useRouter();
  const [lobbyCode, setLobbyCode] = useState("");
  const [deckId, setDeckId] = useState("");
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    supabase
      .from("decks")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .then(({ data }) => {
        if (data) {
          setDecks(data);
          if (data.length > 0) setDeckId(data[0].id);
        }
      });
  }, [user]);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !deckId) return;
    setLoading(true);
    setError(null);

    const supabase = createClient();

    // Find the match by lobby code
    const { data: match, error: findError } = await supabase
      .from("matches")
      .select("*")
      .eq("lobby_code", lobbyCode)
      .eq("lobby_status", "waiting")
      .single();

    if (findError || !match) {
      setError("Code invalide ou match introuvable.");
      setLoading(false);
      return;
    }

    if (match.player1_id === user.id) {
      setError("Tu ne peux pas rejoindre ton propre match !");
      setLoading(false);
      return;
    }

    // Join the match
    const { error: updateError } = await supabase
      .from("matches")
      .update({
        player2_id: user.id,
        player2_deck_id: deckId,
        lobby_status: "in_progress",
        started_at: new Date().toISOString(),
      })
      .eq("id", match.id);

    if (updateError) {
      setError("Erreur lors de la connexion au match.");
      setLoading(false);
    } else {
      router.push(`/app/match/${match.id}`);
    }
  }

  return (
    <div className="space-y-6 max-w-md">
      <h1 className="text-3xl font-bold">Rejoindre un match</h1>

      <Card className="p-6">
        <form onSubmit={handleJoin} className="space-y-4">
          <Input
            label="Code du lobby"
            placeholder="123456"
            value={lobbyCode}
            onChange={(e) =>
              setLobbyCode(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            maxLength={6}
            className="text-center text-2xl font-mono tracking-[0.3em]"
            required
          />

          <Select
            label="Ton deck"
            value={deckId}
            onChange={(e) => setDeckId(e.target.value)}
            options={
              decks.length > 0
                ? decks.map((d) => ({
                    value: d.id,
                    label: `${d.deck_name} (${d.format})`,
                  }))
                : [{ value: "", label: "Aucun deck disponible" }]
            }
          />

          {error && (
            <p className="text-sm text-red-400 text-center">{error}</p>
          )}

          <Button
            type="submit"
            loading={loading}
            disabled={lobbyCode.length !== 6 || !deckId}
            className="w-full"
          >
            Rejoindre le match
          </Button>
        </form>
      </Card>
    </div>
  );
}
