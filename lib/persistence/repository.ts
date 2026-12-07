import type { CharacterLifeEvent, CharacterModel, ChatSession } from "@/types";
import type { AdaptationWeights } from "@/lib/adaptation/action-adaptation";

export type AppRepository = {
  loadCharacter: (profileId: string) => Promise<CharacterModel | null>;
  saveCharacter: (character: CharacterModel) => Promise<CharacterModel>;
  addLifeEvent: (profileId: string, event: CharacterLifeEvent) => Promise<void>;
  loadAdaptationWeights: (profileId: string) => Promise<AdaptationWeights>;
  saveAdaptationWeights: (
    profileId: string,
    weights: AdaptationWeights,
  ) => Promise<void>;
  loadChat: (sessionId: string) => Promise<ChatSession | null>;
  saveChat: (session: ChatSession) => Promise<ChatSession>;
  resetAll: (profileId: string) => Promise<void>;
};

export type PersistenceProvider = "local" | "supabase";
