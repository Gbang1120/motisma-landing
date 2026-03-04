import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/shared/Header";
import Footer from "@/components/landing/Footer";
import Badge from "@/components/ui/Badge";

const posts: Record<string, { title: string; content: string; tags: string[]; date: string }> = {
  "guide-debutant-tcg": {
    title: "Guide du debutant Pokemon TCG — Tout savoir pour commencer",
    content: `Le Pokemon TCG (Trading Card Game) est un jeu de cartes a collectionner base sur l'univers Pokemon. Deux joueurs s'affrontent avec des decks de 60 cartes.

## Les bases

Chaque joueur commence avec un Pokemon Actif et jusqu'a 5 Pokemon sur le Banc. L'objectif est de recuperer 6 cartes Recompense en mettant KO les Pokemon adverses.

## Types de cartes

- **Pokemon** : Vos combattants. Pokemon de Base, Evolution, ex, V, VMAX, VSTAR...
- **Dresseurs** : Objets, Supporters, Stades. Ils vous aident pendant la partie.
- **Energies** : Necessaires pour utiliser les attaques de vos Pokemon.

## Construire son premier deck

Un bon deck contient generalement :
- 12-16 Pokemon
- 28-34 Dresseurs
- 10-14 Energies

## Prochaines etapes

Inscrivez-vous sur Motisma pour commencer a jouer des matchs classes et suivre votre progression !`,
    tags: ["guide", "debutant"],
    date: "20 fevrier 2026",
  },
  "meta-standard-fevrier-2026": {
    title: "Meta Standard fevrier 2026 — Tier List et analyses",
    content: `Le format Standard evolue constamment. Voici notre analyse du meta en fevrier 2026.

## Tier S
- **Charizard ex** — Toujours dominant grace a sa capacite a accelerer l'energie.
- **Dragapult ex** — Spread damage efficace et bon matchup contre le meta.

## Tier A
- **Lugia VSTAR** — Archetypal Engine puissant avec Archeops.
- **Lost Box** — Flexible et difficile a contrer.

## Tier B
- **Gardevoir ex** — Bon contre certains matchups mais fragile.
- **Roaring Moon** — Agressif mais inconsistant.

## Tendances
Le meta favorise les decks rapides et consistants. Les decks control sont en difficulte face a la pression offensive du Tier S.`,
    tags: ["meta", "tier-list", "standard"],
    date: "15 fevrier 2026",
  },
  "comment-fonctionne-elo": {
    title: "Comment fonctionne le classement Elo sur Motisma ?",
    content: `Le systeme Elo est utilise depuis des decennies aux echecs pour evaluer le niveau des joueurs. Motisma l'adapte au Pokemon TCG.

## Principe de base

Chaque joueur commence a 1200 Elo. Apres chaque match :
- Le gagnant gagne des points
- Le perdant en perd
- La quantite depend de la difference de niveau entre les joueurs

## K-Factor

Le K-Factor determine l'amplitude des changements :
- **K=40** pour les nouveaux joueurs (< 30 matchs) — calibration rapide
- **K=32** pour les joueurs confirmes
- **K=16** pour les Masters (2000+ Elo) — stabilite

## Les rangs

| Rang | Elo |
|------|-----|
| Bronze | 0-1199 |
| Silver | 1200-1399 |
| Gold | 1400-1599 |
| Platinum | 1600-1799 |
| Diamond | 1800-1999 |
| Master | 2000+ |

## Comment progresser

Jouez regulierement, analysez vos matchups, et affinez votre deck. Motisma vous donne toutes les stats pour progresser.`,
    tags: ["guide", "elo"],
    date: "10 fevrier 2026",
  },
};

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = posts[slug];
  if (!post) return {};

  return {
    title: post.title,
    description: post.content.slice(0, 160),
  };
}

export function generateStaticParams() {
  return Object.keys(posts).map((slug) => ({ slug }));
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = posts[slug];

  if (!post) notFound();

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">{post.title}</h1>
        <p className="text-sm text-[#B8B0A6] mb-10">{post.date}</p>

        <article className="prose max-w-none text-[#7A7268] leading-relaxed whitespace-pre-line">
          {post.content}
        </article>
      </main>
      <Footer />
    </>
  );
}
