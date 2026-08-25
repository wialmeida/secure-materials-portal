import { describe, it, expect, vi, beforeEach } from "vitest";
import crypto from "node:crypto";

const SYNTHETIC_SECRET = "synthetic-test-secret-do-not-use-in-production";

vi.mock("@/lib/prisma", () => ({
  prisma: { ssoJti: { create: vi.fn() } },
}));

function signToken(
  payload: Record<string, unknown>,
  secret = SYNTHETIC_SECRET
): string {
  const b64 = (obj: unknown) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const header = b64({ alg: "HS256", typ: "JWT" });
  const body = b64(payload);
  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${body}`)
    .digest("base64url");
  return `${header}.${body}.${signature}`;
}

function validPayload(overrides: Record<string, unknown> = {}) {
  const now = Math.floor(Date.now() / 1000);
  return {
    iss: "epe",
    aud: "repositorio",
    sub: "alex@example.com",
    name: "Alex Morgan",
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + 60,
    ...overrides,
  };
}

describe("verifySsoToken (signed SSO handoff)", () => {
  beforeEach(() => {
    process.env.REPO_SSO_SECRET = SYNTHETIC_SECRET;
  });

  it("accepts a validly signed, non-expired payload", async () => {
    const { verifySsoToken } = await import("@/lib/sso");
    const token = signToken(validPayload());
    const claims = verifySsoToken(token);
    expect(claims?.sub).toBe("alex@example.com");
  });

  it("rejects a token whose signature does not match the payload", async () => {
    const { verifySsoToken } = await import("@/lib/sso");
    const token = signToken(validPayload(), "a-different-secret");
    expect(verifySsoToken(token)).toBeNull();
  });

  it("rejects an expired payload", async () => {
    const { verifySsoToken } = await import("@/lib/sso");
    const now = Math.floor(Date.now() / 1000);
    const token = signToken(validPayload({ exp: now - 10 }));
    expect(verifySsoToken(token)).toBeNull();
  });

  it("rejects a malformed token (wrong number of segments)", async () => {
    const { verifySsoToken } = await import("@/lib/sso");
    const token = signToken(validPayload());
    const [header, body] = token.split(".");
    expect(verifySsoToken(`${header}.${body}`)).toBeNull();
  });

  it("rejects a token with an unexpected issuer or audience", async () => {
    const { verifySsoToken } = await import("@/lib/sso");
    const token = signToken(validPayload({ iss: "unknown-system" }));
    expect(verifySsoToken(token)).toBeNull();
  });

  it("rejects a token whose iat is too far in the future (clock skew guard)", async () => {
    const { verifySsoToken } = await import("@/lib/sso");
    const now = Math.floor(Date.now() / 1000);
    const token = signToken(validPayload({ iat: now + 300 }));
    expect(verifySsoToken(token)).toBeNull();
  });
});

describe("tryConsumeJti (replay protection)", () => {
  it("accepts the first use of a jti", async () => {
    vi.resetModules();
    vi.doMock("@/lib/prisma", () => ({
      prisma: { ssoJti: { create: vi.fn().mockResolvedValue({}) } },
    }));
    const { tryConsumeJti } = await import("@/lib/sso");
    const accepted = await tryConsumeJti("jti-first-use", new Date(Date.now() + 60_000));
    expect(accepted).toBe(true);
  });

  it("rejects a replayed jti (unique constraint violation)", async () => {
    vi.resetModules();
    const { Prisma } = await import("@/generated/prisma/client");
    const duplicateError = new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
      code: "P2002",
      clientVersion: "test",
    });
    vi.doMock("@/lib/prisma", () => ({
      prisma: { ssoJti: { create: vi.fn().mockRejectedValue(duplicateError) } },
    }));
    const { tryConsumeJti } = await import("@/lib/sso");
    const accepted = await tryConsumeJti("jti-reused", new Date(Date.now() + 60_000));
    expect(accepted).toBe(false);
  });
});
