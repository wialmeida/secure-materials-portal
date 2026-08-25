#!/usr/bin/env node
// Gera um token de handoff SSO válido (mesma lógica do EPE) pra testar o
// endpoint /sso manualmente. Uso: node scripts/generate-sso-token.mjs [email] [ttlSeconds]
import crypto from "node:crypto";

const secret = process.env.REPO_SSO_SECRET;
if (!secret) {
  console.error("Defina REPO_SSO_SECRET no ambiente (ex.: rode com `node -r dotenv/config`).");
  process.exit(1);
}

const email = process.argv[2] ?? "teste@epe.com";
const ttlSeconds = Number(process.argv[3] ?? 60);
const now = Math.floor(Date.now() / 1000);

const header = { alg: "HS256", typ: "JWT" };
const payload = {
  iss: "epe",
  aud: "repositorio",
  sub: email,
  name: "Usuário de Teste",
  jti: crypto.randomUUID(),
  iat: now,
  exp: now + ttlSeconds,
};

const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
const h = b64(header);
const p = b64(payload);
const signature = crypto.createHmac("sha256", secret).update(`${h}.${p}`).digest("base64url");

console.log(`${h}.${p}.${signature}`);
