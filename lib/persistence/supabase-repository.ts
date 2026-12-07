import { createClient } from "@supabase/supabase-js";
import type { AppRepository } from "./repository";
import type { CharacterModel } from "@/types";
import { seedCharacter } from "@/lib/character/seed-character";

export function createSupabaseRepository(): AppRepository {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase configuration is missing");

  const client = createClient(url, key);

  return {
    async loadCharacter(profileId) {
      const [profile, memories, moods, lifeEvents, adaptation] =
        await Promise.all([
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
          client
            .from("adaptation_settings")
            .select("*")
            .eq("profile_id", profileId)
            .maybeSingle(),
        ]);

      if (
        profile.error ||
        memories.error ||
        moods.error ||
        lifeEvents.error ||
        adaptation.error
      ) {
        throw new Error("Failed to load character from Supabase");
      }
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
          id: row.id,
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
          id: row.id,
          title: row.title,
          description: row.description,
          type: row.type,
          occurredAt: row.occurred_at,
        })),
      };
    },
    async saveCharacter(character) {
      const profileId = character.profile.id;
      const [
        { error: profileError },
        { error: moodError },
        { error: adaptationError },
      ] = await Promise.all([
        client.from("profiles").upsert({
          id: profileId,
          name: character.profile.name,
          pronouns: character.profile.pronouns,
          biography: character.profile.biography,
          settings: character.settings,
          updated_at: new Date().toISOString(),
        }),
        client.from("moods").insert({
          profile_id: profileId,
          mood: character.state.mood,
          mood_level: character.state.moodLevel,
          activity: character.state.activity,
          updated_at: character.state.updatedAt,
        }),
        client.from("adaptation_settings").upsert({
          profile_id: profileId,
          response_warmth: 70,
          memory_influence: 65,
          news_interest: 50,
          updated_at: new Date().toISOString(),
        }),
      ]);
      if (profileError || moodError || adaptationError) {
        throw new Error("Failed to save character to Supabase");
      }

      const memories = character.memories.map((memory) => ({
        id: memory.id,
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
        if (error) throw new Error("Failed to save memories to Supabase");
      }

      const lifeEvents = character.lifeEvents.map((event) => ({
        id: event.id,
        profile_id: profileId,
        title: event.title,
        description: event.description,
        type: event.type,
        occurred_at: event.occurredAt,
      }));
      if (lifeEvents.length) {
        const { error } = await client.from("life_events").upsert(lifeEvents);
        if (error) throw new Error("Failed to save life events to Supabase");
      }

      return character;
    },
    async loadChat(sessionId) {
      const { data: chat, error: chatError } = await client
        .from("chats")
        .select("*")
        .eq("id", sessionId)
        .maybeSingle();
      if (chatError) throw new Error("Failed to load chat from Supabase");
      if (!chat) return null;

      const { data: messages, error: messagesError } = await client
        .from("chat_messages")
        .select("*")
        .eq("chat_id", sessionId)
        .order("created_at", { ascending: true });
      if (messagesError) throw new Error("Failed to load chat messages");

      return {
        id: chat.id,
        characterId: chat.profile_id,
        updatedAt: chat.updated_at,
        messages: (messages ?? []).map((message) => ({
          id: message.id,
          role: message.role,
          content: message.content,
          createdAt: message.created_at,
          status: message.status,
        })),
      };
    },
    async saveChat(session) {
      const { error: chatError } = await client.from("chats").upsert({
        id: session.id,
        profile_id: session.characterId,
        title: "Главный чат",
        updated_at: session.updatedAt,
      });
      if (chatError) throw new Error("Failed to save chat to Supabase");

      const messages = session.messages.map((message) => ({
        id: message.id,
        chat_id: session.id,
        role: message.role,
        content: message.content,
        status: message.status,
        created_at: message.createdAt,
      }));
      if (messages.length) {
        const { error: messagesError } = await client
          .from("chat_messages")
          .upsert(messages);
        if (messagesError) throw new Error("Failed to save chat messages");
      }

      return session;
    },
    async resetAll(profileId) {
      const { error } = await client
        .from("profiles")
        .delete()
        .eq("id", profileId);
      if (error) throw new Error("Failed to reset Supabase data");
    },
  };
}
