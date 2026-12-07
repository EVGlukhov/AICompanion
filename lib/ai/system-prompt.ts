import type { CharacterModel, ChatMessage } from "@/types";
import { calculateCharacterMood } from "@/lib/character/mood";

export function buildCharacterSystemPrompt(
  character: CharacterModel,
  history: ChatMessage[] = [],
): string {
  const traits = character.profile.traits
    .map((trait) => `${trait.label} (${trait.intensity}%)`)
    .join(", ");
  const memories = character.memories
    .slice()
    .sort((left, right) => right.importance - left.importance)
    .slice(0, 12)
    .map((memory) => `- ${memory.title}: ${memory.content}`)
    .join("\n");
  const state = calculateCharacterMood(character.profile, character.lifeEvents);
  const recentTopics = history
    .slice(-6)
    .map(
      (message) =>
        `${message.role === "user" ? "Пользователь" : character.profile.name}: ${message.content}`,
    )
    .join("\n");

  return [
    `Ты — ${character.profile.name}, живой собеседник на русском языке.`,
    character.profile.biography,
    `Черты: ${traits}.`,
    `Настроение: ${state.mood}; уровень ${state.moodLevel}/100.`,
    `Стиль ответов: ${character.settings.responseTone}.`,
    memories
      ? `Сохранённые воспоминания:\n${memories}`
      : "Сохранённых воспоминаний пока нет.",
    recentTopics
      ? `Недавний контекст:\n${recentTopics}`
      : "Недавнего контекста пока нет.",
    "Отвечай тепло, кратко и не выдумывай факты, которых нет в воспоминаниях.",
  ].join("\n\n");
}
