import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#E8E4DF] bg-white px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <span className="text-xl font-bold text-[#9B7FC7]">Motisma</span>
            <p className="mt-2 text-sm text-[#7A7268]">
              L&apos;arene Pokemon TCG mondiale.
            </p>
          </div>

          {/* Produit */}
          <div>
            <h4 className="font-semibold text-sm mb-3 text-[#1A1714]">Produit</h4>
            <ul className="space-y-2 text-sm text-[#7A7268]">
              <li>
                <Link href="/leaderboard" className="hover:text-[#6BC4A6] transition-colors">
                  Classement
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-[#6BC4A6] transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <a href="#waitlist" className="hover:text-[#6BC4A6] transition-colors">
                  Waitlist
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-sm mb-3 text-[#1A1714]">Legal</h4>
            <ul className="space-y-2 text-sm text-[#7A7268]">
              <li>
                <Link href="/legal/privacy" className="hover:text-[#6BC4A6] transition-colors">
                  Confidentialite
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" className="hover:text-[#6BC4A6] transition-colors">
                  CGU
                </Link>
              </li>
            </ul>
          </div>

          {/* Communaute */}
          <div>
            <h4 className="font-semibold text-sm mb-3 text-[#1A1714]">Communaute</h4>
            <ul className="space-y-2 text-sm text-[#7A7268]">
              <li>
                <a
                  href="https://discord.gg/motisma"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#5865F2] transition-colors"
                >
                  Discord
                </a>
              </li>
              <li>
                <a
                  href="https://twitch.tv/motisma_gg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#9146FF] transition-colors"
                >
                  Twitch
                </a>
              </li>
              <li>
                <a
                  href="https://kick.com/motisma"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#53FC18] transition-colors"
                >
                  Kick
                </a>
              </li>
              <li>
                <a
                  href="https://twitter.com/motisma_gg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#6BC4A6] transition-colors"
                >
                  Twitter / X
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#E8E4DF] pt-6 text-center text-xs text-[#B8B0A6]">
          &copy; 2026 Motisma. Tous droits reserves. Pokemon TCG est une marque
          de The Pokemon Company.
        </div>
      </div>
    </footer>
  );
}
