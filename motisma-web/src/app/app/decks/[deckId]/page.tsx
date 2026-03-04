"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { ArrowLeft, CheckCircle, XCircle, Trash2 } from "lucide-react";
import type { Deck } from "@/types";

export default function DeckDetailPage() {
  const params = useParams();
  const deckId = params.deckId as string;
  const [deck, setDeck] = useState<Deck | null>(null);
  const [loading, setLoading] = useState(true);
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("decks")
      .select("*")
      .eq("id", deckId)
      .single()
      .then(({ data }) => {
        if (data) setDeck(data);
        setLoading(false);
      });
  }, [deckId]);

  async function handleValidate() {
    setValidating(true);
    const supabase = createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.rpc as any)("validate_deck", {
      p_deck_id: deckId,
    });

    if (data) {
      // Reload deck
      const { data: updated } = await supabase
        .from("decks")
        .select("*")
        .eq("id", deckId)
        .single();
      if (updated) setDeck(updated);
    }
    setValidating(false);
  }

  if (loading) return <div className="text-[#7A7268]">Chargement...</div>;
  if (!deck) return <div className="text-[#7A7268]">Deck introuvable</div>;

  const cardList = Array.isArray(deck.deck_list) ? deck.deck_list : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/app/decks">
          <Button variant="ghost" size="sm">
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">{deck.deck_name}</h1>
          {deck.archetype && (
            <p className="text-[#7A7268]">{deck.archetype}</p>
          )}
        </div>
      </div>

      {/* Status & stats */}
      <div className="flex flex-wrap gap-3">
        <Badge>{deck.format.toUpperCase()}</Badge>
        <Badge>{deck.total_cards} cartes</Badge>
        {deck.is_validated ? (
          <Badge variant="success">
            <CheckCircle size={12} className="mr-1" />
            Valide
          </Badge>
        ) : (
          <Badge variant="warning">
            <XCircle size={12} className="mr-1" />
            Non valide
          </Badge>
        )}
        {deck.total_matches > 0 && (
          <>
            <Badge variant="info">{deck.total_matches} matchs</Badge>
            <Badge variant="info">{deck.win_rate}% WR</Badge>
          </>
        )}
      </div>

      {/* Validation */}
      {!deck.is_validated && (
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Validation requise</p>
              <p className="text-sm text-[#7A7268]">
                Valide ton deck pour pouvoir l&apos;utiliser en ranked.
              </p>
            </div>
            <Button loading={validating} onClick={handleValidate} size="sm">
              Valider
            </Button>
          </div>
          {deck.validation_errors && (
            <div className="mt-4 space-y-1">
              {(deck.validation_errors as Array<{ error?: string; card?: string }>).map((err, i) => (
                <p key={i} className="text-sm text-red-400">
                  {err.error || `${err.card}: ${err.error}`}
                </p>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Card list */}
      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4">Liste de cartes</h2>
        <div className="space-y-1 font-mono text-sm">
          {cardList.map((cardItem, i) => {
            const card = cardItem as Record<string, unknown>;
            return (
              <div
                key={i}
                className="flex justify-between py-1 border-b border-[#E8E4DF] last:border-0"
              >
                <span className="text-[#1A1714]">
                  {String(card.name || card.card_id || "")}
                </span>
                <span className="text-[#7A7268]">x{String(card.quantity || 0)}</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
