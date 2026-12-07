import type { CharacterLifeEvent, CharacterModel } from "@/types";
import { seedCharacter } from "./seed-character";

export function cloneCharacter(character: CharacterModel): CharacterModel {
  return structuredClone(character);
}

export function resetCharacterToSeed(options?: {
  preserveLifeEvents?: boolean;
  lifeEvents?: CharacterLifeEvent[];
}): CharacterModel {
  const reset = cloneCharacter(seedCharacter);

  if (options?.preserveLifeEvents && options.lifeEvents) {
    reset.lifeEvents = structuredClone(options.lifeEvents);
  }

  return reset;
}
