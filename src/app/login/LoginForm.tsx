"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Loader2, Mail } from "lucide-react";
import { signIn } from "next-auth/react";
import { Alert } from "@/components/Alert";
import { AuthCard } from "@/components/AuthCard";
import { BrandLogoCarousel } from "@/components/BrandLogoCarousel";
import { PasswordField } from "@/components/PasswordField";
import { TextField } from "@/components/TextField";
import { CTA_CLASSES } from "@/lib/theme";

export function LoginForm() {
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get("registered") === "1";
  const ssoErro = searchParams.get("erro");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsPending(true);
    const result = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    });
    setIsPending(false);

    if (result?.error) {
      setError("Email ou senha inválidos.");
      return;
    }

    window.location.href = "/";
  }

  return (
    <AuthCard title="Entrar" topSlot={<BrandLogoCarousel />}>
      <div className="flex flex-col gap-4">
        {justRegistered && (
          <Alert variant="success">Conta criada com sucesso. Faça login para continuar.</Alert>
        )}
        {ssoErro && (
          <Alert variant="error">
            {ssoErro === "sso_reuso"
              ? "Este link de acesso já foi utilizado. Volte ao EPE e clique novamente."
              : "Não foi possível entrar pelo EPE. Tente novamente pelo link do EPE."}
          </Alert>
        )}
        <form action={handleSubmit} className="flex flex-col gap-4">
          <TextField
            id="email"
            name="email"
            type="email"
            label="Email"
            icon={Mail}
            autoComplete="email"
            required
          />
          <PasswordField
            id="password"
            name="password"
            label="Senha"
            autoComplete="current-password"
            required
          />
          {error && <Alert variant="error">{error}</Alert>}
          <button type="submit" disabled={isPending} className={`${CTA_CLASSES} px-4 py-2.5 text-sm`}>
            {isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isPending ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <p className="text-center text-sm text-muted-foreground">
          Ainda não tem conta?{" "}
          <Link href="/register" className="font-medium text-info hover:underline">
            Criar conta
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
