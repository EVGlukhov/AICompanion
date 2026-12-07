import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AppRepository } from "./repository";
import type { CharacterLifeEvent, CharacterModel } from "@/types";
import { seedCharacter } from "@/lib/character/seed-character";
import type { Database } from "@/types/supabase";
import {
  resetAdaptationWeights,
  type AdaptationWeights,
} from "@/lib/adaptation/action-adaptation";

let supabaseClient: SupabaseClient<Database> | undefined;
let anonymousUserIdPromise: Promise<string> | undefined;

function storedId(profileId: string, id: string) {
  return `${profileId}:${id}`;
}

function modelId(profileId: string, id: string) {
  const prefix = `${profileId}:`;
  return id.startsWith(prefix) ? id.slice(prefix.length) : id;
}

async function getAnonymousUserId(
  client: SupabaseClient<Database>,
): Promise<string> {
  if (!anonymousUserIdPromise) {
    anonymousUserIdPromise = (async () => {
      const {
        data: { session },
        error: sessionError,
      } = await client.auth.getSession();
      if (sessionError) throw sessionError;
      if (session) return session.user.id;

      const { data, error } = await client.auth.signInAnonymously();
      if (error) throw error;
      if (!data.user)
        throw new Error("Supabase anonymous sign-in returned no user");
      return data.user.id;
    })().catch((error: unknown) => {
      anonymousUserIdPromise = undefined;
      throw error;
    });
  }

  return anonymousUserIdPromise;
}

export function createSupabaseRepository(): AppRepository {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase configuration is missing");

  supabaseClient ??= createClient<Database>(url, key);
  const client = supabaseClient;

  async function ensureProfile(profileId: string) {
    const { error } = await client.from("profiles").upsert(
      {
        id: profileId,
        name: seedCharacter.profile.name,
        pronouns: seedCharacter.profile.pronouns,
        biography: seedCharacter.profile.biography,
        settings: seedCharacter.settings,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id", ignoreDuplicates: true },
    );
    if (error) throw error;
  }

  return {
    async loadCharacter() {
      const profileId = await getAnonymousUserId(client);
      const [profile, memories, moods, lifeEvents] = await Promise.all([
        client.from("profiles").select("*").eq("id", profileId).maybeSingle(),
        client.from("memories").select("*").eq("profile_id", profileId),
        client
          .from("moods")
          .select("*")
          .eq("profile_id", profileId)
          .order("updated_at", { ascending: false })
          .limit(1),
        client
          .from("life_events")
          .select("*")
          .eq("profile_id", profileId)
          .order("occurred_at", { ascending: false }),
      ]);

      if (profile.error) throw profile.error;
      if (memories.error) throw memories.error;
      if (moods.error) throw moods.error;
      if (lifeEvents.error) throw lifeEvents.error;
      if (!profile.data) return null;

      const moodRow = moods.data?.[0];
      return {
        ...structuredClone(seedCharacter),
        profile: {
          ...seedCharacter.profile,
          id: profile.data.id,
          name: profile.data.name,
          pronouns: profile.data.pronouns,
          biography: profile.data.biography,
        },
        settings: profile.data.settings as CharacterModel["settings"],
        memories: (memories.data ?? []).map((row) => ({
          id: modelId(profileId, row.id),
          kind: row.kind,
          title: row.title,
          content: row.content,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          importance: row.importance,
        })),
        state: moodRow
          ? {
              mood: moodRow.mood as CharacterModel["state"]["mood"],
              moodLevel: moodRow.mood_level,
              activity: moodRow.activity,
              updatedAt: moodRow.updated_at,
            }
          : seedCharacter.state,
        lifeEvents: (lifeEvents.data ?? []).map((row) => ({
          id: modelId(profileId, row.id),
          title: row.title,
          description: row.description,
          type: row.type,
          occurredAt: row.occurred_at,
        })),
      };
    },
    async saveCharacter(character) {
      const profileId = await getAnonymousUserId(client);
      const { error: profileError } = await client.from("profiles").upsert({
        id: profileId,
        name: character.profile.name,
        pronouns: character.profile.pronouns,
        biography: character.profile.biography,
        settings: character.settings,
        updated_at: new Date().toISOString(),
      });
      if (profileError) throw profileError;

      const { error: moodError } = await client.from("moods").insert({
        profile_id: profileId,
        mood: character.state.mood,
        mood_level: character.state.moodLevel,
        activity: character.state.activity,
        updated_at: character.state.updatedAt,
      });
      if (moodError) throw moodError;

      const memories = character.memories.map((memory) => ({
        id: storedId(profileId, memory.id),
        profile_id: profileId,
        kind: memory.kind,
        title: memory.title,
        content: memory.content,
        importance: memory.importance,
        created_at: memory.createdAt,
        updated_at: memory.updatedAt,
      }));
      if (memories.length) {
        const { error } = await client.from("memories").upsert(memories);
        if (error) throw error;
      }

      const lifeEvents = character.lifeEvents.map((event) => ({
        id: storedId(profileId, event.id),
        profile_id: profileId,
        title: event.title,
        description: event.description,
        type: event.type,
        occurred_at: event.occurredAt,
      }));
      if (lifeEvents.length) {
        const { error } = await client.from("life_events").upsert(lifeEvents);
        if (error) throw error;
      }

      return character;
    },
    async addLifeEvent(_profileId, event: CharacterLifeEvent) {
      const profileId = await getAnonymousUserId(client);
      await ensureProfile(profileId);
      const { error } = await client.from("life_events").upsert({
        id: storedId(profileId, event.id),
        profile_id: profileId,
        title: event.title,
        description: event.description,
        type: event.type,
        occurred_at: event.occurredAt,
      });
      if (error) throw error;
    },
    async loadAdaptationWeights() {
      const profileId = await getAnonymousUserId(client);
      const { data, error } = await client
        .from("adaptation_settings")
        .select("*")
        .eq("profile_id", profileId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return resetAdaptationWeights();

      return {
        responseWarmth: data.response_warmth,
        memoryInfluence: data.memory_influence,
        newsInterest: data.news_interest,
      };
    },
    async saveAdaptationWeights(_profileId, weights: AdaptationWeights) {
      const profileId = await getAnonymousUserId(client);
      await ensureProfile(profileId);
      const { error } = await client.from("adaptation_settings").upsert({
        profile_id: profileId,
        response_warmth: weights.responseWarmth,
        memory_influence: weights.memoryInfluence,
        news_interest: weights.newsInterest,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    async loadChat(sessionId) {
      const profileId = await getAnonymousUserId(client);
      const { data: chat, error: chatError } = await client
        .from("chats")
        .select("*")
        .eq("id", profileId)
        .maybeSingle();
      if (chatError) throw chatError;
      if (!chat) return null;

      const { data: messages, error: messagesError } = await client
        .from("chat_messages")
        .select("*")
        .eq("chat_id", profileId)
        .order("created_at", { ascending: true });
      if (messagesError) throw messagesError;

      return {
        id: sessionId,
        characterId: seedCharacter.profile.id,
        updatedAt: chat.updated_at,
        messages: (messages ?? []).map((message) => ({
          id: modelId(profileId, message.id),
          role: message.role,
          content: message.content,
          createdAt: message.created_at,
          status: message.status,
        })),
      };
    },
    async saveChat(session) {
      const profileId = await getAnonymousUserId(client);
      await ensureProfile(profileId);

      const { error: chatError } = await client.from("chats").upsert({
        id: profileId,
        profile_id: profileId,
        title: "Главный чат",
        updated_at: session.updatedAt,
      });
      if (chatError) throw chatError;

      const messages = session.messages.map((message) => ({
        id: storedId(profileId, message.id),
        chat_id: profileId,
        role: message.role,
        content: message.content,
        status: message.status,
        created_at: message.createdAt,
      }));
      if (messages.length) {
        const { error: messagesError } = await client
          .from("chat_messages")
          .upsert(messages);
        if (messagesError) throw messagesError;
      }

      return session;
    },
    async resetAll() {
      const profileId = await getAnonymousUserId(client);
      const { error } = await client
        .from("profiles")
        .delete()
        .eq("id", profileId);
      if (error) throw error;
    },
  };
}
