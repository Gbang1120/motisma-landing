import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { LocaleProvider } from "@/lib/i18n/LocaleContext";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://motisma.gg"
  ),
  title: {
    default: "Motisma — Arbitre IA pour Pokemon TCG | Classement mondial",
    template: "%s | Motisma",
  },
  description:
    "Transforme chaque partie de Pokemon TCG physique en un duel homologue, arbitre par IA, avec classement mondial Elo. De Bronze a Master.",
  keywords: [
    "Pokemon TCG",
    "arbitre IA",
    "classement mondial",
    "Elo",
    "tournoi Pokemon",
    "jeu de cartes",
    "TCG Arena",
    "Motisma",
  ],
  authors: [{ name: "Motisma" }],
  creator: "Motisma",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    alternateLocale: "en_US",
    siteName: "Motisma",
    title: "Motisma — Arbitre IA pour Pokemon TCG",
    description:
      "Transforme chaque partie de Pokemon TCG physique en un duel homologue avec classement mondial Elo.",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Motisma — TCG Arena",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Motisma — Arbitre IA pour Pokemon TCG",
    description:
      "Classement mondial Elo pour le Pokemon TCG physique. De Bronze a Master.",
    images: ["/images/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
