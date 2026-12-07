import { describe, expect, it } from "vitest";
import { createLocalRepository } from "@/lib/persistence/local-repository";
import { seedCharacter } from "@/lib/character/seed-character";
import {
  resetAdaptationWeights,
  seedAdaptationWeights,
} from "@/lib/adaptation/action-adaptation";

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

  it("clears character and chat data on reset", async () => {
    const repository = createLocalRepository(createMemoryStorage());
    await repository.saveCharacter(seedCharacter);
    await repository.resetAll(seedCharacter.profile.id);

    expect(await repository.loadCharacter(seedCharacter.profile.id)).toBeNull();
  });
});
