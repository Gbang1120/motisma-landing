"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Check } from "lucide-react";
import type { Deck } from "@/types";

export default function NewMatchPage() {
  const { user } = useUser();
  const router = useRouter();
  const [format, setFormat] = useState("standard");
  const [matchType, setMatchType] = useState("ranked");
  const [deckId, setDeckId] = useState("");
  const [decks, setDecks] = useState<Deck[]>([]);
  const [lobbyCode, setLobbyCode] = useState<string | null>(null);
  const [matchId, setMatchId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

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

  async function handleCreate() {
    if (!user || !deckId) return;
    setLoading(true);

    const supabase = createClient();

    // Generate lobby code
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: code } = await (supabase.rpc as any)("generate_lobby_code");

    const { data: match, error } = await supabase
      .from("matches")
      .insert({
        player1_id: user.id,
        player2_id: user.id, // Temporary, will be updated when opponent joins
        format,
        match_type: matchType,
        player1_deck_id: deckId,
        lobby_code: code,
        lobby_status: "waiting",
      })
      .select()
      .single();

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    setMatchId(match.id);
    setLobbyCode(code);
    setLoading(false);
  }

  function copyCode() {
    if (lobbyCode) {
      navigator.clipboard.writeText(lobbyCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  // Lobby created — show QR + code
  if (lobbyCode && matchId) {
    return (
      <div className="space-y-6 max-w-md mx-auto text-center">
        <h1 className="text-3xl font-bold">Match cree !</h1>
        <p className="text-[#7A7268]">
          Partage ce code avec ton adversaire pour qu&apos;il rejoigne le match.
        </p>

        <Card className="p-8">
          <div className="flex justify-center mb-6">
            <div className="bg-white p-4 rounded-xl">
              <QRCodeSVG
                value={`motisma://match/join/${lobbyCode}`}
                size={180}
              />
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <p className="text-4xl font-bold font-mono tracking-[0.3em] text-[#9B7FC7]">
              {lobbyCode}
            </p>
            <button
              onClick={copyCode}
              className="text-[#7A7268] hover:text-[#1A1714] cursor-pointer"
            >
              {copied ? <Check size={20} /> : <Copy size={20} />}
            </button>
          </div>

          <p className="text-sm text-[#7A7268] mt-4">
            En attente d&apos;un adversaire...
          </p>
        </Card>

        <Button
          variant="secondary"
          onClick={() => router.push(`/app/match/${matchId}`)}
        >
          Aller au match
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-md">
      <h1 className="text-3xl font-bold">Creer un match</h1>

      <Card className="p-6 space-y-4">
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

        <Select
          label="Type"
          value={matchType}
          onChange={(e) => setMatchType(e.target.value)}
          options={[
            { value: "ranked", label: "Ranked (affecte l'Elo)" },
            { value: "casual", label: "Casual (pas d'effet sur l'Elo)" },
          ]}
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

        {decks.length === 0 && (
          <p className="text-sm text-yellow-400">
            Cree un deck avant de lancer un match.
          </p>
        )}

        <Button
          onClick={handleCreate}
          loading={loading}
          disabled={!deckId}
          className="w-full"
        >
          Creer le match
        </Button>
      </Card>
    </div>
  );
}
