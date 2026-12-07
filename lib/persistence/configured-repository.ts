import type { AppRepository } from "./repository";
import { createBrowserLocalRepository } from "./local-repository";
import { createSupabaseRepository } from "./supabase-repository";

export function createConfiguredRepository(): AppRepository {
  const local = createBrowserLocalRepository();

  const supabaseUrl =
    typeof window === "undefined" ? "" : process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    typeof window === "undefined"
      ? ""
      : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const persistenceProvider =
    process.env.NEXT_PUBLIC_PERSISTENCE_PROVIDER?.trim();

  if (persistenceProvider !== "supabase" || !supabaseUrl || !supabaseKey) {
    return local;
  }

  let supabase: AppRepository;
  try {
    supabase = createSupabaseRepository();
  } catch {
    return local;
  }

  return {
    loadCharacter: async (profileId) => {
      try {
        return await supabase.loadCharacter(profileId);
      } catch {
        return local.loadCharacter(profileId);
      }
    },
    saveCharacter: async (character) => {
      try {
        return await supabase.saveCharacter(character);
      } catch {
        return local.saveCharacter(character);
      }
    },
    async loadChat(sessionId) {
      try {
        return await supabase.loadChat(sessionId);
      } catch {
        return local.loadChat(sessionId);
      }
    },
    async saveChat(session) {
      try {
        return await supabase.saveChat(session);
      } catch {
        return local.saveChat(session);
      }
    },
    async resetAll(profileId) {
      try {
        await supabase.resetAll(profileId);
      } catch {
        await local.resetAll(profileId);
        return;
      }
      await local.resetAll(profileId);
    },
  };
}
