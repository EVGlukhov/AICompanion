import type { CharacterModel } from "@/types";
import { createConfiguredRepository } from "@/lib/persistence/configured-repository";
import { seedCharacter } from "./seed-character";

export async function loadPersistedCharacter(): Promise<CharacterModel> {
  const repository = createConfiguredRepository();
  const character = await repository.loadCharacter(seedCharacter.profile.id);
  return character ?? seedCharacter;
}

export async function savePersistedCharacter(
  character: CharacterModel,
): Promise<CharacterModel> {
  return createConfiguredRepository().saveCharacter(character);
}

export async function resetPersistedData(): Promise<void> {
  await createConfiguredRepository().resetAll(seedCharacter.profile.id);
}
