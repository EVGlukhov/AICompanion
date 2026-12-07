import type { CharacterMemory } from "@/types";

export type MemoryExtraction = {
  key: string;
  memory: CharacterMemory;
};

export function extractLongTermMemories(
  message: string,
  now = new Date(),
): MemoryExtraction[] {
  const normalized = message.trim().toLowerCase();
  if (!normalized) return [];

  const timestamp = now.toISOString();
  const memories: MemoryExtraction[] = [];

  if (/итальян|англий|немец|француз/.test(normalized)) {
    const language =
      normalized.match(/итальян|англий|немец|француз/)?.[0] ?? "язык";
    memories.push({
      key: `language:${language}`,
      memory: {
        id: `language-${language}`,
        kind: "goal",
        title: "Учебная цель",
        content: `Пользователь хочет практиковать ${language} язык.`,
        createdAt: timestamp,
        updatedAt: timestamp,
        importance: 82,
      },
    });
  }

  if (/живу в|живём в|дом находится|район/.test(normalized)) {
    memories.push({
      key: "fact:home-location",
      memory: {
        id: "home-location",
        kind: "fact",
        title: "Место проживания",
        content: message.trim(),
        createdAt: timestamp,
        updatedAt: timestamp,
        importance: 90,
      },
    });
  }

  if (/люблю|нравится|предпочитаю/.test(normalized)) {
    memories.push({
      key: "preference:declared",
      memory: {
        id: `preference-${Date.now()}`,
        kind: "preference",
        title: "Предпочтение",
        content: message.trim(),
        createdAt: timestamp,
        updatedAt: timestamp,
        importance: 72,
      },
    });
  }

  return memories;
}

export function mergeUniqueMemories(
  existing: CharacterMemory[],
  extracted: MemoryExtraction[],
): CharacterMemory[] {
  const keys = new Set(
    existing.map(
      (memory) => `${memory.kind}:${memory.title}:${memory.content}`,
    ),
  );

  const additions = extracted
    .filter(({ memory }) => {
      const key = `${memory.kind}:${memory.title}:${memory.content}`;
      if (keys.has(key)) return false;
      keys.add(key);
      return true;
    })
    .map(({ memory }) => memory);

  return [...existing, ...additions];
}
