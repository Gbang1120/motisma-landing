import { NextRequest, NextResponse } from "next/server";

const ANALYSIS_PROMPT = `Tu es le Deck Doctor de Motisma, expert en stratégie Pokémon TCG. Analyse la decklist et retourne UNIQUEMENT du JSON valide (pas de markdown, pas de backticks). Format :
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

const SCAN_PROMPT = `Tu es un expert Pokémon TCG. Cette photo montre des cartes Pokémon TCG étalées (un deck de 30 ou 60 cartes).

Identifie TOUTES les cartes visibles sur la photo et retourne UNIQUEMENT une decklist au format texte standard, une carte par ligne :
[quantité] [nom de la carte] [extension abrégée] [numéro]

Exemple :
4 Charizard ex OBF 125
3 Charmeleon OBF 27
4 Charmander OBF 26
12 Fire Energy SVE 2

Règles :
- Compte les duplicatas (si tu vois 3 exemplaires d'une carte, écris "3 NomCarte ...")
- Identifie l'extension (OBF, SVI, PAL, BRS, etc.) depuis le symbole ou le texte sur la carte
- Identifie le numéro de la carte si visible
- Si l'extension ou le numéro n'est pas lisible, mets "UNK" et "000"
- Regroupe les cartes identiques sur une seule ligne
- N'ajoute AUCUN commentaire, AUCUNE explication — juste la decklist brute ligne par ligne`;

async function callClaude(apiKey: string, system: string, messages: unknown[]) {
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
      system,
      messages,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Anthropic API error:", errorText);
    throw new Error("API_ERROR");
  }

  const data = await response.json();
  const content = data.content?.[0]?.text;
  if (!content) throw new Error("EMPTY_RESPONSE");
  return content;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { decklist, image } = body;

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key non configurée" },
        { status: 500 }
      );
    }

    // --- Mode scan photo : extraire la decklist depuis l'image ---
    if (image && typeof image === "string") {
      // Validate base64 image (max ~10MB raw)
      if (image.length > 15_000_000) {
        return NextResponse.json(
          { error: "Image trop volumineuse (max 10 Mo)" },
          { status: 400 }
        );
      }

      // Detect media type from base64 header or default to jpeg
      let mediaType = "image/jpeg";
      const match = image.match(/^data:(image\/(jpeg|png|gif|webp));base64,/);
      if (match) {
        mediaType = match[1];
      }
      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

      try {
        const extractedText = await callClaude(apiKey, SCAN_PROMPT, [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: mediaType,
                  data: base64Data,
                },
              },
              {
                type: "text",
                text: "Identifie toutes les cartes Pokémon TCG visibles sur cette photo et retourne la decklist.",
              },
            ],
          },
        ]);

        return NextResponse.json({ scanned_decklist: extractedText.trim() });
      } catch {
        return NextResponse.json(
          { error: "Impossible de lire les cartes sur la photo. Essaie avec une photo plus nette." },
          { status: 502 }
        );
      }
    }

    // --- Mode texte classique : analyser la decklist ---
    if (!decklist || typeof decklist !== "string" || decklist.trim().length < 10) {
      return NextResponse.json(
        { error: "Decklist invalide ou trop courte" },
        { status: 400 }
      );
    }

    try {
      const content = await callClaude(apiKey, ANALYSIS_PROMPT, [
        {
          role: "user",
          content: `Analyse cette decklist Pokémon TCG :\n\n${decklist}`,
        },
      ]);

      const analysis = JSON.parse(content);
      return NextResponse.json(analysis);
    } catch (err) {
      if (err instanceof Error && err.message === "API_ERROR") {
        return NextResponse.json(
          { error: "Erreur lors de l'analyse" },
          { status: 502 }
        );
      }
      if (err instanceof Error && err.message === "EMPTY_RESPONSE") {
        return NextResponse.json(
          { error: "Reponse vide de l'IA" },
          { status: 502 }
        );
      }
      throw err;
    }
  } catch (error) {
    console.error("Deck Doctor error:", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
