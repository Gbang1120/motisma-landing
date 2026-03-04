import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-8xl font-bold text-[#9B7FC7]">404</h1>
      <p className="text-2xl font-bold mt-4">Page introuvable</p>
      <p className="text-[#7A7268] mt-2 max-w-md">
        La page que tu cherches n&apos;existe pas ou a ete deplacee.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center px-6 py-3 bg-[#9B7FC7] text-white font-medium rounded-lg hover:bg-[#8A6DB6] transition-colors"
      >
        Retour a l&apos;accueil
      </Link>
    </div>
  );
}
