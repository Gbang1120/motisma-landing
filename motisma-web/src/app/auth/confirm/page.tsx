import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function ConfirmPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="max-w-sm w-full p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Email confirme !</h2>
        <p className="text-[#7A7268] mb-6">
          Ton compte est maintenant actif. Connecte-toi pour commencer a
          jouer.
        </p>
        <Link href="/auth/login">
          <Button className="w-full">Se connecter</Button>
        </Link>
      </Card>
    </div>
  );
}
