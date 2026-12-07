import type { CharacterModel, ChatSession } from "@/types";
import type { AppRepository } from "./repository";
import type { LocalChatStorage } from "./local-chat";
import { createLocalChatRepository } from "./local-chat";

export type LocalPersistenceStorage = LocalChatStorage & {
  getItem: Storage["getItem"];
  setItem: Storage["setItem"];
  removeItem: Storage["removeItem"];
};

function characterKey(profileId: string) {
  return `ai-companion:character:${profileId}`;
}

export function createLocalRepository(
  storage: LocalPersistenceStorage | undefined,
): AppRepository {
  const chatRepository = createLocalChatRepository(storage);

  return {
    async loadCharacter(profileId) {
      if (!storage) return null;
      const raw = storage.getItem(characterKey(profileId));
      if (!raw) return null;
      try {
        return JSON.parse(raw) as CharacterModel;
      } catch {
        return null;
      }
    },
    async saveCharacter(character) {
      if (storage) {
        storage.setItem(
          characterKey(character.profile.id),
          JSON.stringify(character),
        );
      }
      return character;
    },
    loadChat: (sessionId) => chatRepository.load(sessionId),
    saveChat: (session: ChatSession) => chatRepository.save(session),
    async resetAll(profileId) {
      storage?.removeItem(characterKey(profileId));
      await chatRepository.clear("main");
    },
  };
}

export function createBrowserLocalRepository(): AppRepository {
  return createLocalRepository(
    typeof window === "undefined" ? undefined : window.localStorage,
  );
}
