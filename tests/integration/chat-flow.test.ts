import { describe, expect, it } from "vitest";
import { createDemoReply } from "@/lib/ai/demo-responder";
import { createLocalRepository } from "@/lib/persistence/local-repository";
import { seedCharacter } from "@/lib/character/seed-character";

function createMemoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
}

describe("chat response flow", () => {
  it("saves a user message and demo response", async () => {
    const repository = createLocalRepository(createMemoryStorage());
    const now = new Date().toISOString();

    await repository.saveChat({
      id: "main",
      characterId: seedCharacter.profile.id,
      updatedAt: now,
      messages: [
        {
          id: "user-1",
          role: "user",
          content: "Хочу практиковать итальянский",
          createdAt: now,
          status: "sent",
        },
        {
          id: "assistant-1",
          role: "assistant",
          content: createDemoReply(
            "Хочу практиковать итальянский",
            seedCharacter,
          ),
          createdAt: now,
          status: "sent",
        },
      ],
    });

    const loaded = await repository.loadChat("main");
    expect(loaded?.messages).toHaveLength(2);
    expect(loaded?.messages[1].content).toContain("пяти тихих минут");
  });
});
