import type { CharacterLifeEvent, CharacterModel, ChatSession } from "@/types";
import type { AppRepository } from "./repository";
import type { LocalChatStorage } from "./local-chat";
import { createLocalChatRepository } from "./local-chat";
import { addLifeEvent as appendLifeEvent } from "@/lib/character/life-events";
import { seedCharacter } from "@/lib/character/seed-character";
import {
  isAdaptationWeights,
  resetAdaptationWeights,
} from "@/lib/adaptation/action-adaptation";

export type LocalPersistenceStorage = LocalChatStorage & {
  getItem: Storage["getItem"];
  setItem: Storage["setItem"];
  removeItem: Storage["removeItem"];
};

function characterKey(profileId: string) {
  return `ai-companion:character:${profileId}`;
}

function adaptationKey(profileId: string) {
  return `ai-companion:adaptation:${profileId}`;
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
    async addLifeEvent(profileId, event: CharacterLifeEvent) {
      const character =
        (await this.loadCharacter(profileId)) ?? structuredClone(seedCharacter);
      await this.saveCharacter({
        ...character,
        lifeEvents: appendLifeEvent(character.lifeEvents, event),
      });
    },
    async loadAdaptationWeights(profileId) {
      const raw = storage?.getItem(adaptationKey(profileId));
      if (!raw) return resetAdaptationWeights();

      try {
        const weights: unknown = JSON.parse(raw);
        return isAdaptationWeights(weights)
          ? weights
          : resetAdaptationWeights();
      } catch {
        return resetAdaptationWeights();
      }
    },
    async saveAdaptationWeights(profileId, weights) {
      storage?.setItem(adaptationKey(profileId), JSON.stringify(weights));
    },
    loadChat: (sessionId) => chatRepository.load(sessionId),
    saveChat: (session: ChatSession) => chatRepository.save(session),
    async resetAll(profileId) {
      storage?.removeItem(characterKey(profileId));
      storage?.removeItem(adaptationKey(profileId));
      await chatRepository.clear("main");
    },
  };
}

export function createBrowserLocalRepository(): AppRepository {
  return createLocalRepository(
    typeof window === "undefined" ? undefined : window.localStorage,
  );
}
