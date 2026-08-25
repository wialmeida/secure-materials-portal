import { describe, it, expect, vi, beforeEach } from "vitest";
import { resolveAuthorization } from "@/lib/authorization";

vi.mock("@/auth", () => ({
  auth: vi.fn(),
}));

describe("resolveAuthorization (proxy-level access control)", () => {
  it("allows an unauthenticated request to a public path (/login)", () => {
    expect(resolveAuthorization("/login", false)).toBe(true);
  });

  it("rejects an unauthenticated request to a protected path", () => {
    expect(resolveAuthorization("/marca/qualitin", false)).toBe(false);
  });

  it("allows an authenticated request to a protected path", () => {
    expect(resolveAuthorization("/marca/qualitin", true)).toBe(true);
  });

  it("treats /api/drive downloads as protected (auth required)", () => {
    expect(resolveAuthorization("/api/drive/abc123", false)).toBe(false);
  });
});

describe("requireAdmin (admin-only server actions)", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("rejects when there is no active session", async () => {
    vi.doMock("@/auth", () => ({ auth: vi.fn().mockResolvedValue(null) }));
    const { requireAdmin } = await import("@/app/admin/actions");
    await expect(requireAdmin()).rejects.toThrow();
  });

  it("rejects an authenticated user without the ADMIN role", async () => {
    vi.doMock("@/auth", () => ({
      auth: vi.fn().mockResolvedValue({ user: { id: "u1", role: "USER" } }),
    }));
    const { requireAdmin } = await import("@/app/admin/actions");
    await expect(requireAdmin()).rejects.toThrow();
  });

  it("resolves for an authenticated user with the ADMIN role", async () => {
    vi.doMock("@/auth", () => ({
      auth: vi.fn().mockResolvedValue({ user: { id: "u2", role: "ADMIN" } }),
    }));
    const { requireAdmin } = await import("@/app/admin/actions");
    await expect(requireAdmin()).resolves.toBeUndefined();
  });
});
