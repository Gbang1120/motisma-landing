import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/shared/Header";
import Footer from "@/components/landing/Footer";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Blog — Guides, Tier Lists & Meta Pokemon TCG",
  description:
    "Guides, tier lists, analyses meta et actualites du Pokemon TCG. Progressez avec Motisma.",
};

const placeholderPosts = [
  {
    slug: "guide-debutant-tcg",
    title: "Guide du debutant Pokemon TCG — Tout savoir pour commencer",
    excerpt:
      "Tu debutes au Pokemon TCG ? Decouvre les bases, les regles essentielles et nos conseils pour tes premieres parties.",
    tags: ["guide", "debutant"],
    date: "20 fevrier 2026",
  },
  {
    slug: "meta-standard-fevrier-2026",
    title: "Meta Standard fevrier 2026 — Tier List et analyses",
    excerpt:
      "Decouvre les meilleurs decks du format Standard en fevrier 2026. Tier list, matchups et analyses detaillees.",
    tags: ["meta", "tier-list", "standard"],
    date: "15 fevrier 2026",
  },
  {
    slug: "comment-fonctionne-elo",
    title: "Comment fonctionne le classement Elo sur Motisma ?",
    excerpt:
      "Explications detaillees du systeme Elo utilise par Motisma. K-factor, calibration, rangs et progression.",
    tags: ["guide", "elo"],
    date: "10 fevrier 2026",
  },
];

export default function BlogPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <h1 className="text-4xl font-bold mb-4">Blog</h1>
        <p className="text-[#7A7268] mb-12">
          Guides, tier lists, analyses meta et actualites du Pokemon TCG.
        </p>

        <div className="space-y-6">
          {placeholderPosts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`}>
              <Card hover className="p-6">
                <div className="flex flex-wrap gap-2 mb-3">
                  {post.tags.map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
                <h2 className="text-xl font-bold mb-2 text-[#1A1714]">
                  {post.title}
                </h2>
                <p className="text-[#7A7268] mb-3">{post.excerpt}</p>
                <p className="text-xs text-[#B8B0A6]">{post.date}</p>
              </Card>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
