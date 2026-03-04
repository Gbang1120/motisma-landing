"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { CheckCircle, AlertTriangle, Clock } from "lucide-react";
import type { Match, Profile } from "@/types";

export default function MatchPage() {
  const params = useParams();
  const matchId = params.matchId as string;
  const { user } = useUser();
  const router = useRouter();
  const [match, setMatch] = useState<Match | null>(null);
  const [opponent, setOpponent] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [confirmResult, setConfirmResult] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();

    async function loadMatch() {
      const { data: matchData } = await supabase
        .from("matches")
        .select("*")
        .eq("id", matchId)
        .single();

      if (matchData) {
        setMatch(matchData);
        const opponentId =
          matchData.player1_id === user!.id
            ? matchData.player2_id
            : matchData.player1_id;

        const { data: opponentData } = await supabase
          .from("profiles")
          .select("*")
          .eq("user_id", opponentId)
          .single();
        if (opponentData) setOpponent(opponentData);
      }
      setLoading(false);
    }

    loadMatch();

    // Realtime subscription
    const channel = supabase
      .channel(`match-${matchId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "matches", filter: `id=eq.${matchId}` },
        (payload) => {
          setMatch(payload.new as Match);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, matchId]);

  async function handleConfirm(reportedWinnerId: string) {
    if (!user) return;
    setConfirming(true);

    const supabase = createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.rpc as any)("confirm_match_result", {
      p_match_id: matchId,
      p_reported_winner_id: reportedWinnerId,
    });

    if (data) {
      const result = data as { success: boolean; status?: string; reason?: string };
      if (result.success && result.status === "waiting_for_opponent") {
        setConfirmResult("waiting");
      } else if (result.success && !result.status) {
        // Match resolved — redirect to review
        router.push(`/app/match/${matchId}/review`);
      } else if (!result.success && result.reason === "disputed") {
        setConfirmResult("disputed");
      }
    }
    setConfirming(false);
  }

  if (loading) return <div className="text-[#7A7268]">Chargement...</div>;
  if (!match || !user) return <div className="text-[#7A7268]">Match introuvable</div>;

  const isPlayer1 = match.player1_id === user.id;
  const myConfirmed = isPlayer1 ? match.player1_confirmed : match.player2_confirmed;

  // Match completed
  if (match.lobby_status === "completed" || match.result !== "pending") {
    return (
      <div className="max-w-md mx-auto text-center space-y-6">
        <CheckCircle size={48} className="text-green-400 mx-auto" />
        <h1 className="text-3xl font-bold">Match termine !</h1>
        <Button onClick={() => router.push(`/app/match/${matchId}/review`)}>
          Voir le recap
        </Button>
      </div>
    );
  }

  // Waiting for confirmation
  if (confirmResult === "waiting" || myConfirmed) {
    return (
      <div className="max-w-md mx-auto text-center space-y-6">
        <Clock size={48} className="text-yellow-400 mx-auto" />
        <h1 className="text-2xl font-bold">En attente</h1>
        <p className="text-[#7A7268]">
          Tu as confirme le resultat. En attente de la confirmation de ton
          adversaire...
        </p>
      </div>
    );
  }

  // Disputed
  if (confirmResult === "disputed") {
    return (
      <div className="max-w-md mx-auto text-center space-y-6">
        <AlertTriangle size={48} className="text-red-400 mx-auto" />
        <h1 className="text-2xl font-bold">Match conteste</h1>
        <p className="text-[#7A7268]">
          Les resultats ne correspondent pas. Le match est envoye en review.
        </p>
        <Button variant="secondary" onClick={() => router.push("/app")}>
          Retour au dashboard
        </Button>
      </div>
    );
  }

  // In progress — confirm result
  return (
    <div className="max-w-md mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-center">
        Confirmer le resultat
      </h1>

      {opponent && (
        <Card className="p-4 text-center">
          <p className="text-sm text-[#7A7268]">Adversaire</p>
          <p className="font-bold text-lg">{opponent.username}</p>
          <p className="text-sm text-[#7A7268]">
            {opponent.rank_standard} — {opponent.elo_standard} Elo
          </p>
        </Card>
      )}

      <Card className="p-6 space-y-4">
        <p className="text-center font-medium">Qui a gagne ?</p>

        <Button
          className="w-full"
          onClick={() => handleConfirm(user.id)}
          loading={confirming}
        >
          J&apos;ai gagne
        </Button>

        <Button
          variant="secondary"
          className="w-full"
          onClick={() =>
            handleConfirm(
              isPlayer1 ? match.player2_id : match.player1_id
            )
          }
          loading={confirming}
        >
          Mon adversaire a gagne
        </Button>
      </Card>
    </div>
  );
}
