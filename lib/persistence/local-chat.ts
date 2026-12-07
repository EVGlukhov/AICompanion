import type { ChatRepository, ChatSession } from "@/types";

export type LocalChatStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

function storageKey(sessionId: string) {
  return `ai-companion:chat:${sessionId}`;
}

export function createLocalChatRepository(
  storage: LocalChatStorage | undefined,
): ChatRepository {
  return {
    async load(sessionId) {
      if (!storage) return null;

      const raw = storage.getItem(storageKey(sessionId));
      if (!raw) return null;

      try {
        const parsed = JSON.parse(raw) as ChatSession;
        if (
          !parsed.id ||
          !parsed.characterId ||
          !Array.isArray(parsed.messages)
        ) {
          return null;
        }
        return parsed;
      } catch {
        return null;
      }
    },
    async save(session) {
      if (!storage) return session;

      storage.setItem(storageKey(session.id), JSON.stringify(session));
      return session;
    },
    async clear(sessionId) {
      storage?.removeItem(storageKey(sessionId));
    },
  };
}

export const createBrowserLocalChatRepository = (): ChatRepository =>
  createLocalChatRepository(
    typeof window === "undefined" ? undefined : window.localStorage,
  );
