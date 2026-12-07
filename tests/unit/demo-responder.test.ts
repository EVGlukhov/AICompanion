import { describe, expect, it } from "vitest";
import { createDemoReply } from "@/lib/ai/demo-responder";
import { seedCharacter } from "@/lib/character/seed-character";

describe("demo responder", () => {
  it("answers Italian language requests with a small step", () => {
    const reply = createDemoReply(
      "Хочу практиковать итальянский",
      seedCharacter,
    );
    expect(reply).toContain("пяти тихих минут");
  });

  it("returns a greeting for a Russian greeting", () => {
    const reply = createDemoReply("Привет", seedCharacter);
    expect(reply).toContain("Ира");
  });
});
