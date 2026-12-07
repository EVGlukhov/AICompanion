import { afterEach, describe, expect, it, vi } from "vitest";
import type { ChatSession } from "@/types";
import { seedCharacter } from "@/lib/character/seed-character";
import { seedAdaptationWeights } from "@/lib/adaptation/action-adaptation";

const supabaseMocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  getSession: vi.fn().mockResolvedValue({
    data: { session: null },
    error: null,
  }),
  signInAnonymously: vi.fn().mockResolvedValue({
    data: { user: { id: "c01e7aa7-9e83-4db4-b6dc-e18526db1251" } },
    error: null,
  }),
  upserts: [] as Array<{ table: string; values: unknown }>,
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: supabaseMocks.createClient,
}));

import { createSupabaseRepository } from "@/lib/persistence/supabase-repository";

const testClient = {
  auth: {
    getSession: supabaseMocks.getSession,
    signInAnonymously: supabaseMocks.signInAnonymously,
  },
  from(table: string) {
    return {
      upsert(values: unknown) {
        supabaseMocks.upserts.push({ table, values });
        return Promise.resolve({ error: null });
      },
      insert(values: unknown) {
        supabaseMocks.upserts.push({ table, values });
        return Promise.resolve({ error: null });
      },
    };
  },
};

describe("Supabase repository", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    supabaseMocks.upserts.length = 0;
  });

  it("uses the anonymous user's UUID and stores app IDs safely", async () => {
    const profileId = "c01e7aa7-9e83-4db4-b6dc-e18526db1251";
    const session: ChatSession = {
      id: "main",
      characterId: "ira",
      updatedAt: "2026-12-08T00:00:00.000Z",
      messages: [
        {
          id: "seed-1",
          role: "assistant",
          content: "Привет",
          createdAt: "2026-12-08T00:00:00.000Z",
          status: "sent",
        },
      ],
    };
    supabaseMocks.createClient.mockReturnValue(testClient);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "public-test-key");

    const repository = createSupabaseRepository();
    await repository.saveChat(session);
    await repository.saveCharacter(seedCharacter);
    await repository.saveAdaptationWeights("ira", {
      ...seedAdaptationWeights,
      memoryInfluence: 20,
    });
    await repository.addLifeEvent("ira", {
      id: "daily-story-2026-12-08",
      title: "Заметка 1: Новая мелодия",
      description: "Ира нашла мелодию со спокойным ритмом.",
      type: "story",
      occurredAt: "2026-12-08T00:00:00.000Z",
    });

    expect(supabaseMocks.signInAnonymously).toHaveBeenCalledOnce();
    expect(supabaseMocks.upserts).toEqual(
      expect.arrayContaining([
        {
          table: "profiles",
          values: expect.objectContaining({ id: profileId }),
        },
        {
          table: "chats",
          values: expect.objectContaining({
            id: profileId,
            profile_id: profileId,
          }),
        },
        {
          table: "chat_messages",
          values: [
            expect.objectContaining({
              id: `${profileId}:seed-1`,
              chat_id: profileId,
            }),
          ],
        },
        {
          table: "memories",
          values: [
            expect.objectContaining({
              id: `${profileId}:italian-goal`,
              profile_id: profileId,
            }),
          ],
        },
        {
          table: "life_events",
          values: [
            expect.objectContaining({
              id: `${profileId}:first-conversation`,
              profile_id: profileId,
            }),
          ],
        },
        {
          table: "adaptation_settings",
          values: expect.objectContaining({
            profile_id: profileId,
            memory_influence: 20,
          }),
        },
        {
          table: "life_events",
          values: expect.objectContaining({
            id: `${profileId}:daily-story-2026-12-08`,
            profile_id: profileId,
            type: "story",
          }),
        },
      ]),
    );
  });
});
