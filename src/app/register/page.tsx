"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mail, User } from "lucide-react";
import { Alert } from "@/components/Alert";
import { AuthCard } from "@/components/AuthCard";
import { PasswordField } from "@/components/PasswordField";
import { TextField } from "@/components/TextField";
import { CTA_CLASSES } from "@/lib/theme";
import { registerAction, type RegisterState } from "./actions";

const initialState: RegisterState = {};

export default function RegisterPage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialState
  );

  useEffect(() => {
    if (state.success) {
      router.push("/login?registered=1");
    }
  }, [state, router]);

  return (
    <AuthCard title="Criar conta">
      <div className="flex flex-col gap-4">
        <form action={formAction} className="flex flex-col gap-4">
          <TextField
            id="name"
            name="name"
            type="text"
            label="Nome"
            icon={User}
            autoComplete="name"
            required
          />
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
            autoComplete="new-password"
            minLength={8}
            required
          />
          {state.error && <Alert variant="error">{state.error}</Alert>}
          <button type="submit" disabled={isPending} className={`${CTA_CLASSES} px-4 py-2.5 text-sm`}>
            {isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isPending ? "Criando conta..." : "Criar conta"}
          </button>
        </form>
        <p className="text-center text-sm text-muted-foreground">
          Já tem conta?{" "}
          <Link href="/login" className="font-medium text-info hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
