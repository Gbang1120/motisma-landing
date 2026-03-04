"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/validations/auth";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const result = registerSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string;
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { username: form.username },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setServerError(error.message);
      setLoading(false);
    } else {
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="max-w-sm w-full p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Verifie ton email</h2>
          <p className="text-[#7A7268]">
            Un email de confirmation a ete envoye a{" "}
            <span className="text-[#1A1714] font-medium">{form.email}</span>.
            Clique sur le lien pour activer ton compte.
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
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="text-3xl font-bold text-[#9B7FC7]">
            Motisma
          </Link>
          <h1 className="text-2xl font-bold mt-6">Creer un compte</h1>
        </div>

        <Card className="p-6">
          <form onSubmit={handleRegister} className="space-y-4">
            <Input
              label="Nom d'utilisateur"
              placeholder="trainer_red"
              value={form.username}
              onChange={(e) => update("username", e.target.value)}
              error={errors.username}
              required
            />
            <Input
              type="email"
              label="Email"
              placeholder="ton@email.com"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              error={errors.email}
              required
            />
            <Input
              type="password"
              label="Mot de passe"
              placeholder="8 caracteres min, 1 maj, 1 chiffre"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              error={errors.password}
              required
            />
            <Input
              type="password"
              label="Confirmer le mot de passe"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={(e) => update("confirmPassword", e.target.value)}
              error={errors.confirmPassword}
              required
            />

            {serverError && (
              <p className="text-sm text-red-400 text-center">{serverError}</p>
            )}

            <Button type="submit" loading={loading} className="w-full">
              S&apos;inscrire
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-sm text-[#7A7268]">
          Deja un compte ?{" "}
          <Link
            href="/auth/login"
            className="text-[#9B7FC7] hover:underline font-medium"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
