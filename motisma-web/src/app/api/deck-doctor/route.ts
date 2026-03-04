import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `Tu es le Deck Doctor de Motisma, expert en stratégie Pokémon TCG. Analyse la decklist et retourne UNIQUEMENT du JSON valide (pas de markdown, pas de backticks). Format :
{
  "deck_name": "string",
  "card_count": number,
  "is_legal": boolean,
  "composition": { "pokemon": number, "trainers": number, "energy": number, "score": number, "verdict": "string" },
  "types": { "present": {"Feu": number, ...}, "dominant": "string", "weaknesses": ["string"], "strengths": ["string"], "score": number },
  "matchups": [{ "opponent": "string", "type": "string", "winrate": number, "meta_share": number, "why": "string" }],
  "recommendations": [{ "priority": "haute|moyenne|basse", "title": "string", "explanation": "string", "add": ["string"], "remove": ["string"] }],
  "score": number,
  "verdict": "string",
  "voice_summary": "string — résumé oral de 2-3 phrases pour la lecture vocale"
}`;

export async function POST(request: NextRequest) {
  try {
    const { decklist } = await request.json();

    if (!decklist || typeof decklist !== "string" || decklist.trim().length < 10) {
      return NextResponse.json(
        { error: "Decklist invalide ou trop courte" },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key non configurée" },
        { status: 500 }
      );
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-5-20250929",
        max_tokens: 2000,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Analyse cette decklist Pokémon TCG :\n\n${decklist}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Anthropic API error:", errorText);
      return NextResponse.json(
        { error: "Erreur lors de l'analyse" },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data.content?.[0]?.text;

    if (!content) {
      return NextResponse.json(
        { error: "Reponse vide de l'IA" },
        { status: 502 }
      );
    }

    // Parse the JSON from the response
    const analysis = JSON.parse(content);
    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Deck Doctor error:", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
