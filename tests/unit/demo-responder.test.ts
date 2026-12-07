import { describe, expect, it } from "vitest";
import { createDemoReply } from "@/lib/ai/demo-responder";
import { seedCharacter } from "@/lib/character/seed-character";
import { seedAdaptationWeights } from "@/lib/adaptation/action-adaptation";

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

  it("lets the saved mood influence the fallback reply", () => {
    const reply = createDemoReply(
      "Привет",
      seedCharacter,
      seedAdaptationWeights,
      {
        mood: "tired",
        moodLevel: 30,
        activity: "Слушает внимательно и выбирает спокойный темп",
        updatedAt: "2026-12-08T12:00:00.000Z",
      },
    );

    expect(reply).toContain("чуть более уставшая");
  });

  it("uses response warmth and memory influence in fallback replies", () => {
    const warmReply = createDemoReply(
      "Хочу практиковать итальянский",
      seedCharacter,
      seedAdaptationWeights,
    );
    const noMemoryReply = createDemoReply(
      "Хочу практиковать итальянский",
      seedCharacter,
      { ...seedAdaptationWeights, memoryInfluence: 0 },
    );
    const neutralReply = createDemoReply(
      "Расскажи, что думаешь",
      seedCharacter,
      { ...seedAdaptationWeights, responseWarmth: 0 },
    );
    const warmOpenReply = createDemoReply(
      "Расскажи, что думаешь",
      seedCharacter,
      { ...seedAdaptationWeights, responseWarmth: 100 },
    );

    expect(warmReply).toContain("Я помню цель");
    expect(noMemoryReply).not.toContain("Я помню цель");
    expect(neutralReply).not.toBe(warmOpenReply);
  });

  it("does not invent current news in demo mode", () => {
    const reply = createDemoReply("Какие новости?", seedCharacter);
    expect(reply).toContain("не подключена");
    expect(reply).toContain("не хочу придумывать факты");
  });
});
