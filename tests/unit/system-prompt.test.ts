import { describe, expect, it } from "vitest";
import { buildCharacterSystemPrompt } from "@/lib/ai/system-prompt";
import { seedCharacter } from "@/lib/character/seed-character";
import { seedAdaptationWeights } from "@/lib/adaptation/action-adaptation";

describe("character system prompt", () => {
  it("includes honest and empathetic response rules", () => {
    const prompt = buildCharacterSystemPrompt(seedCharacter);

    expect(prompt).toContain("если не знаешь или не уверена");
    expect(prompt).toContain(
      "Не утверждай, что точно знаешь чувства пользователя",
    );
    expect(prompt).toContain("Не представляй вымышленные личные истории");
  });

  it("applies memory influence while keeping the character traits fixed", () => {
    const noMemoryPrompt = buildCharacterSystemPrompt(seedCharacter, [], {
      ...seedAdaptationWeights,
      memoryInfluence: 0,
    });
    const memoryPrompt = buildCharacterSystemPrompt(seedCharacter, [], {
      ...seedAdaptationWeights,
      memoryInfluence: 100,
    });

    expect(noMemoryPrompt).not.toContain("Практика итальянского");
    expect(memoryPrompt).toContain("Практика итальянского");
    expect(memoryPrompt).toContain("не меняют устойчивые черты персонажа");
  });
});
