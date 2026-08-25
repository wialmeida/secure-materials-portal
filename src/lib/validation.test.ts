import { describe, it, expect } from "vitest";
import { registerSchema } from "@/app/register/actions";
import { extractDriveId } from "@/lib/driveLink";

describe("registerSchema (account registration input)", () => {
  it("accepts valid synthetic registration data", () => {
    const result = registerSchema.safeParse({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "correct-horse-battery",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a missing/empty name", () => {
    const result = registerSchema.safeParse({
      name: "",
      email: "alex@example.com",
      password: "correct-horse-battery",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email format", () => {
    const result = registerSchema.safeParse({
      name: "Alex Morgan",
      email: "not-an-email",
      password: "correct-horse-battery",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = registerSchema.safeParse({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "short1",
    });
    expect(result.success).toBe(false);
  });
});

describe("extractDriveId (admin material/version configuration input)", () => {
  it("extracts the ID from a Drive folder URL", () => {
    expect(extractDriveId("https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOp")).toBe(
      "1AbCdEfGhIjKlMnOp"
    );
  });

  it("extracts the ID from a Drive file URL", () => {
    expect(
      extractDriveId("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing")
    ).toBe("1AbCdEfGhIjKlMnOp");
  });

  it("returns null for input that is neither a recognized URL nor a bare ID", () => {
    expect(extractDriveId("not a valid drive link")).toBeNull();
  });
});
