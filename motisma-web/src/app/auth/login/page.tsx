"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/app";

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(
        error.message === "Invalid login credentials"
          ? "Email ou mot de passe incorrect"
          : error.message
      );
      setLoading(false);
    } else {
      router.push(redirect);
    }
  }

  async function handleGoogleLogin() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?redirect=${redirect}`,
      },
    });
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="text-3xl font-bold text-[#9B7FC7]">
            Motisma
          </Link>
          <h1 className="text-2xl font-bold mt-6">Connexion</h1>
        </div>

        <Card className="p-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="email"
              label="Email"
              placeholder="ton@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              type="password"
              label="Mot de passe"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && (
              <p className="text-sm text-red-400 text-center">{error}</p>
            )}

            <Button type="submit" loading={loading} className="w-full">
              Se connecter
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E8E4DF]" />
            <span className="text-xs text-[#7A7268]">ou</span>
            <div className="h-px flex-1 bg-[#E8E4DF]" />
          </div>

          <Button
            variant="secondary"
            className="w-full"
            onClick={handleGoogleLogin}
          >
            Continuer avec Google
          </Button>

          <div className="mt-6 text-center text-sm text-[#7A7268]">
            <Link
              href="/auth/reset"
              className="text-[#9B7FC7] hover:underline"
            >
              Mot de passe oublie ?
            </Link>
          </div>
        </Card>

        <p className="mt-6 text-center text-sm text-[#7A7268]">
          Pas encore de compte ?{" "}
          <Link
            href="/auth/register"
            className="text-[#9B7FC7] hover:underline font-medium"
          >
            S&apos;inscrire
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-[#7A7268]">Chargement...</div>}>
      <LoginForm />
    </Suspense>
  );
}
