import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export interface SsoClaims {
  iss: string;
  aud: string;
  sub: string;
  name: string | null;
  jti: string;
  iat: number;
  exp: number;
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

/**
 * Verifica a assinatura HMAC-SHA256 e as claims do token de handoff do EPE.
 * Não faz a checagem de anti-replay (jti) — isso é responsabilidade de
 * `tryConsumeJti`, que precisa do banco e fica separado por testabilidade.
 */
export function verifySsoToken(token: string): SsoClaims | null {
  const parts = token.split(".");
  if (parts.length !== 3) {
    console.error("[sso] token malformado — esperava 3 partes separadas por '.', recebeu", parts.length);
    return null;
  }
  const [header, payloadPart, signature] = parts;

  const secret = process.env.REPO_SSO_SECRET;
  if (!secret) {
    console.error("[sso] REPO_SSO_SECRET não configurado no ambiente");
    return null;
  }

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${payloadPart}`)
    .digest("base64url");
  if (!safeEqual(signature, expectedSignature)) {
    console.error(
      "[sso] assinatura inválida — segredo diferente entre EPE/Repo, ou encoding diferente (precisa ser base64url dos dois lados)"
    );
    return null;
  }

  let payload: SsoClaims;
  try {
    payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
  } catch (error) {
    console.error("[sso] payload não é JSON válido depois de decodificar base64url:", error);
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  if (payload.iss !== "epe") {
    console.error("[sso] claim 'iss' inesperada:", payload.iss);
    return null;
  }
  if (payload.aud !== "repositorio") {
    console.error("[sso] claim 'aud' inesperada:", payload.aud);
    return null;
  }
  if (!payload.exp || payload.exp < now) {
    console.error("[sso] token expirado ou sem 'exp':", { exp: payload.exp, now });
    return null;
  }
  if (payload.iat && payload.iat > now + 30) {
    console.error("[sso] 'iat' no futuro (relógio dessincronizado entre EPE e Repo?):", { iat: payload.iat, now });
    return null;
  }
  if (!payload.sub) {
    console.error("[sso] claim 'sub' (email) ausente");
    return null;
  }

  return payload;
}

/**
 * Marca um `jti` como usado. Retorna `false` se ele já tinha sido consumido
 * antes (replay) — usa a unicidade da chave primária da tabela SsoJti em vez
 * de um SELECT seguido de INSERT, pra não ter uma corrida entre as duas
 * chamadas.
 */
export async function tryConsumeJti(jti: string, expiresAt: Date): Promise<boolean> {
  try {
    await prisma.ssoJti.create({ data: { jti, expiresAt } });
    return true;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return false;
    }
    throw error;
  }
}
