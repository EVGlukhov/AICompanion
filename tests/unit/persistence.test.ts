import { describe, expect, it } from "vitest";
import { createLocalRepository } from "@/lib/persistence/local-repository";
import { seedCharacter } from "@/lib/character/seed-character";
import {
  resetAdaptationWeights,
  seedAdaptationWeights,
} from "@/lib/adaptation/action-adaptation";
import { createDailyCharacterStory } from "@/lib/character/daily-story";
import { updateMoodFromConversation } from "@/lib/character/mood";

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

describe("local persistence fallback", () => {
  it("saves and loads character data", async () => {
    const repository = createLocalRepository(createMemoryStorage());
    await repository.saveCharacter(seedCharacter);

    const loaded = await repository.loadCharacter(seedCharacter.profile.id);
    expect(loaded?.profile.name).toBe("Ира");
  });

  it("persists adaptation weights and clears them on reset", async () => {
    const repository = createLocalRepository(createMemoryStorage());
    const weights = { ...seedAdaptationWeights, memoryInfluence: 20 };

    await repository.saveAdaptationWeights(seedCharacter.profile.id, weights);
    expect(
      await repository.loadAdaptationWeights(seedCharacter.profile.id),
    ).toEqual(weights);

    await repository.resetAll(seedCharacter.profile.id);
    expect(
      await repository.loadAdaptationWeights(seedCharacter.profile.id),
    ).toEqual(resetAdaptationWeights());
  });

  it("persists a fictional character story in local storage", async () => {
    const repository = createLocalRepository(createMemoryStorage());
    const story = createDailyCharacterStory(
      seedCharacter.lifeEvents,
      new Date("2026-12-08T12:00:00.000Z"),
    );
    if (!story) throw new Error("Expected a daily story");

    await repository.addLifeEvent(seedCharacter.profile.id, story);
    const character = await repository.loadCharacter(seedCharacter.profile.id);

    expect(character?.lifeEvents).toContainEqual(story);
  });

  it("persists conversation mood and its reason", async () => {
    const repository = createLocalRepository(createMemoryStorage());
    const update = updateMoodFromConversation(
      seedCharacter.state,
      "Мне стало грустно",
      "message-1",
      new Date("2026-12-08T12:00:00.000Z"),
    );
    if (!update) throw new Error("Expected an explicit mood update");

    await repository.saveCharacter({
      ...seedCharacter,
      state: update.state,
      lifeEvents: [...seedCharacter.lifeEvents, update.event],
    });

    const loaded = await repository.loadCharacter(seedCharacter.profile.id);
    expect(loaded?.state).toEqual(update.state);
    expect(loaded?.lifeEvents).toContainEqual(update.event);
  });

  it("clears character and chat data on reset", async () => {
    const repository = createLocalRepository(createMemoryStorage());
    await repository.saveCharacter(seedCharacter);
    await repository.resetAll(seedCharacter.profile.id);

    expect(await repository.loadCharacter(seedCharacter.profile.id)).toBeNull();
  });
});
