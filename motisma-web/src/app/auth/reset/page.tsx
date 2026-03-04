"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback`,
    });

    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  }

  if (sent) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="max-w-sm w-full p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Email envoye</h2>
          <p className="text-[#7A7268]">
            Si un compte existe pour {email}, tu recevras un lien de
            reinitialisation.
          </p>
          <Link href="/auth/login">
            <Button variant="secondary" className="mt-6">
              Retour a la connexion
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="text-3xl font-bold text-[#9B7FC7]">
            Motisma
          </Link>
          <h1 className="text-2xl font-bold mt-6">Mot de passe oublie</h1>
        </div>

        <Card className="p-6">
          <form onSubmit={handleReset} className="space-y-4">
            <Input
              type="email"
              label="Email"
              placeholder="ton@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {error && (
              <p className="text-sm text-red-400 text-center">{error}</p>
            )}
            <Button type="submit" loading={loading} className="w-full">
              Envoyer le lien
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-sm text-[#7A7268]">
          <Link
            href="/auth/login"
            className="text-[#9B7FC7] hover:underline"
          >
            Retour a la connexion
          </Link>
        </p>
      </div>
    </div>
  );
}
