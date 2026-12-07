import type { AppRepository } from "./repository";
import { createBrowserLocalRepository } from "./local-repository";
import { createSupabaseRepository } from "./supabase-repository";

export function createConfiguredRepository(): AppRepository {
  const local = createBrowserLocalRepository();

  if (typeof window === "undefined") return local;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const persistenceProvider =
    process.env.NEXT_PUBLIC_PERSISTENCE_PROVIDER?.trim();

  if (persistenceProvider !== "supabase") return local;
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase persistence is missing its public configuration");
  }

  const supabase = createSupabaseRepository();

  return {
    async loadCharacter(profileId) {
      const character = await supabase.loadCharacter(profileId);
      if (character) return character;

      const localCharacter = await local.loadCharacter(profileId);
      return localCharacter ? supabase.saveCharacter(localCharacter) : null;
    },
    saveCharacter: (character) => supabase.saveCharacter(character),
    addLifeEvent: (profileId, event) => supabase.addLifeEvent(profileId, event),
    loadAdaptationWeights: (profileId) =>
      supabase.loadAdaptationWeights(profileId),
    saveAdaptationWeights: (profileId, weights) =>
      supabase.saveAdaptationWeights(profileId, weights),
    async loadChat(sessionId) {
      const session = await supabase.loadChat(sessionId);
      if (session) return session;

      const localSession = await local.loadChat(sessionId);
      return localSession ? supabase.saveChat(localSession) : null;
    },
    saveChat: (session) => supabase.saveChat(session),
    async resetAll(profileId) {
      await supabase.resetAll(profileId);
      await local.resetAll(profileId);
    },
  };
}
