import { NextRequest, NextResponse } from "next/server";
import { signIn } from "@/auth";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? "";

  // Base para montar URLs absolutas de redirect: atrás do proxy do Coolify
  // (Traefik), request.url reflete o scheme/host internos do container
  // (ex.: http://0.0.0.0:3000), não o domínio público — usar os headers
  // x-forwarded-proto/x-forwarded-host que o proxy injeta (padrão pra apps
  // atrás de reverse proxy) em vez de confiar em request.url ou depender de
  // uma env var configurada certinho.
  const proto = request.headers.get("x-forwarded-proto") ?? "https";
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
  const base = `${proto}://${host}`;

  // Nota: qualquer exceção lançada dentro de authorize() (as duas classes
  // customizadas, ou qualquer outra, ex.: falha de banco dentro de
  // tryConsumeJti) chega até este catch — o Auth.js embrulha exceções
  // genéricas em CallbackRouteError, que também é um AuthError. Só as duas
  // classes customizadas têm um `code` reconhecido; qualquer outra cai no
  // erro=sso genérico.
  try {
    const url = await signIn("sso", { token, redirect: false, redirectTo: "/" });
    return NextResponse.redirect(new URL(url, base));
  } catch (error) {
    console.error("[sso] falha ao processar handoff:", error);
    const code = (error as { code?: string } | null)?.code;
    const erro = code === "sso_reuso" ? "sso_reuso" : "sso";
    return NextResponse.redirect(new URL(`/login?erro=${erro}`, base));
  }
}
