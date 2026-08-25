import { describe, it, expect, vi, beforeEach } from "vitest";

const filesList = vi.fn();
const filesGet = vi.fn();

vi.mock("googleapis", () => ({
  google: {
    auth: { JWT: vi.fn() },
    drive: vi.fn(() => ({
      files: { list: filesList, get: filesGet },
    })),
  },
}));

const SYNTHETIC_PEM = [
  "-----BEGIN PRIVATE KEY-----",
  Buffer.from("synthetic-key-material-for-tests-only").toString("base64"),
  "-----END PRIVATE KEY-----",
].join("\n");

describe("Google Drive boundary (mocked provider)", () => {
  beforeEach(() => {
    vi.resetModules();
    filesList.mockReset();
    filesGet.mockReset();
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = "synthetic-service-account@example.iam.gserviceaccount.com";
    process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY = SYNTHETIC_PEM;
  });

  it("maps a Drive files.list response into normalized DriveFile entries", async () => {
    filesList.mockResolvedValue({
      data: {
        files: [
          {
            id: "file-1",
            name: "Synthetic Material Guide.pdf",
            mimeType: "application/pdf",
            modifiedTime: "2026-01-01T00:00:00.000Z",
            size: "1024",
          },
        ],
      },
    });
    const { listFilesInFolder } = await import("@/lib/googleDrive");
    const files = await listFilesInFolder("folder-synthetic-id");
    expect(files).toEqual([
      {
        id: "file-1",
        name: "Synthetic Material Guide.pdf",
        mimeType: "application/pdf",
        modifiedTime: "2026-01-01T00:00:00.000Z",
        size: "1024",
      },
    ]);
  });

  it("returns files and no error when listFilesInFolderSafe succeeds", async () => {
    filesList.mockResolvedValue({ data: { files: [] } });
    const { listFilesInFolderSafe } = await import("@/lib/googleDrive");
    const result = await listFilesInFolderSafe("folder-synthetic-id");
    expect(result).toEqual({ files: [], error: null });
  });

  it("returns an empty list and a user-facing error when the provider call fails", async () => {
    filesList.mockRejectedValue(new Error("Drive API unavailable"));
    const { listFilesInFolderSafe } = await import("@/lib/googleDrive");
    const result = await listFilesInFolderSafe("folder-synthetic-id");
    expect(result.files).toEqual([]);
    expect(result.error).toBeTruthy();
  });
});
