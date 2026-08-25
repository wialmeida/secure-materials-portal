import { describe, it, expect, vi, beforeEach } from "vitest";
import { Readable } from "node:stream";

const streamFile = vi.fn();

vi.mock("@/lib/googleDrive", () => ({
  streamFile: (...args: unknown[]) => streamFile(...args),
}));

describe("downloadFileResponse (secure download/streaming boundary)", () => {
  beforeEach(() => {
    streamFile.mockReset();
  });

  it("streams a mocked file with the correct headers on success", async () => {
    streamFile.mockResolvedValue({
      stream: Readable.from([Buffer.from("synthetic file contents")]),
      fileName: "Synthetic Material Guide.pdf",
      mimeType: "application/pdf",
    });
    const { downloadFileResponse } = await import("@/lib/download");
    const response = await downloadFileResponse("file-synthetic-id");

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/pdf");
    expect(response.headers.get("Content-Disposition")).toContain(
      "Synthetic%20Material%20Guide.pdf"
    );
  });

  it("percent-encodes non-ASCII characters in the downloaded file name", async () => {
    streamFile.mockResolvedValue({
      stream: Readable.from([Buffer.from("synthetic file contents")]),
      fileName: "Guia de Materiais Ação.pdf",
      mimeType: "application/pdf",
    });
    const { downloadFileResponse } = await import("@/lib/download");
    const response = await downloadFileResponse("file-synthetic-id");

    expect(response.headers.get("Content-Disposition")).toContain(
      encodeURIComponent("Guia de Materiais Ação.pdf")
    );
  });

  it("returns a 502 with a user-facing message when the provider call fails", async () => {
    streamFile.mockRejectedValue(new Error("Drive API unavailable"));
    const { downloadFileResponse } = await import("@/lib/download");
    const response = await downloadFileResponse("missing-file-id");

    expect(response.status).toBe(502);
    const body = await response.text();
    expect(body.length).toBeGreaterThan(0);
  });
});
