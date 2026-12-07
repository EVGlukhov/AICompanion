import type { CharacterModel } from "@/types";
import { createBrowserLocalRepository } from "@/lib/persistence/local-repository";
import { seedCharacter } from "./seed-character";

export async function loadPersistedCharacter(): Promise<CharacterModel> {
  const repository = createBrowserLocalRepository();
  const character = await repository.loadCharacter(seedCharacter.profile.id);
  return character ?? seedCharacter;
}

export async function savePersistedCharacter(
  character: CharacterModel,
): Promise<CharacterModel> {
  return createBrowserLocalRepository().saveCharacter(character);
}

export async function resetPersistedData(): Promise<void> {
  await createBrowserLocalRepository().resetAll(seedCharacter.profile.id);
}
