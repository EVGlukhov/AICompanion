import type { CharacterModel, ChatSession } from "@/types";

export type AppRepository = {
  loadCharacter: (profileId: string) => Promise<CharacterModel | null>;
  saveCharacter: (character: CharacterModel) => Promise<CharacterModel>;
  loadChat: (sessionId: string) => Promise<ChatSession | null>;
  saveChat: (session: ChatSession) => Promise<ChatSession>;
  resetAll: (profileId: string) => Promise<void>;
};

export type PersistenceProvider = "local" | "supabase";
