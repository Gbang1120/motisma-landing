import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Motisma Overlay",
  robots: "noindex, nofollow",
};

export default function OverlayLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body style={{ background: "transparent", margin: 0, padding: 0 }}>
        {children}
      </body>
    </html>
  );
}
