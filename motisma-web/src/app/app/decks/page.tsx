"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Skeleton from "@/components/ui/Skeleton";
import { Plus, Layers, CheckCircle, XCircle } from "lucide-react";
import type { Deck } from "@/types";

export default function DecksPage() {
  const { user } = useUser();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    supabase
      .from("decks")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("updated_at", { ascending: false })
      .then(({ data }) => {
        if (data) setDecks(data);
        setLoading(false);
      });
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Mes decks</h1>
        <Link href="/app/decks/new">
          <Button>
            <Plus size={16} />
            Nouveau deck
          </Button>
        </Link>
      </div>

      {decks.length === 0 ? (
        <Card className="p-8 text-center">
          <Layers size={48} className="mx-auto text-[#7A7268] mb-4" />
          <p className="text-[#7A7268] mb-4">
            Tu n&apos;as pas encore de deck. Cree-en un pour commencer a jouer !
          </p>
          <Link href="/app/decks/new">
            <Button>
              <Plus size={16} />
              Creer mon premier deck
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {decks.map((deck) => (
            <Link key={deck.id} href={`/app/decks/${deck.id}`}>
              <Card hover className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-lg">{deck.deck_name}</h3>
                    {deck.archetype && (
                      <p className="text-sm text-[#7A7268]">
                        {deck.archetype}
                      </p>
                    )}
                  </div>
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
                </div>
                <div className="flex gap-4 text-sm text-[#7A7268]">
                  <span className="uppercase font-medium">{deck.format}</span>
                  <span>{deck.total_cards} cartes</span>
                  {deck.total_matches > 0 && (
                    <>
                      <span>{deck.total_matches} matchs</span>
                      <span>{deck.win_rate}% WR</span>
                    </>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
