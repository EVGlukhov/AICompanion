import type { CharacterModel, CharacterState, ChatMessage } from "@/types";
import { calculateCharacterMood } from "@/lib/character/mood";
import {
  seedAdaptationWeights,
  type AdaptationWeights,
} from "@/lib/adaptation/action-adaptation";

export function buildCharacterSystemPrompt(
  character: CharacterModel,
  history: ChatMessage[] = [],
  adaptationWeights: AdaptationWeights = seedAdaptationWeights,
  moodState?: CharacterState,
): string {
  const traits = character.profile.traits
    .map((trait) => `${trait.label} (${trait.intensity}%)`)
    .join(", ");
  const memoryLimit = Math.ceil((12 * adaptationWeights.memoryInfluence) / 100);
  const memories = character.memories
    .slice()
    .sort((left, right) => right.importance - left.importance)
    .slice(0, memoryLimit)
    .map((memory) => `- ${memory.title}: ${memory.content}`)
    .join("\n");
  const state =
    moodState ??
    calculateCharacterMood(character.profile, character.lifeEvents);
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
    `Настроение: ${state.mood}; уровень ${state.moodLevel}/100. Позволь настроению слегка влиять на темп и теплоту ответа, не меняя устойчивый характер и не выдавая предположения за факты.`,
    `Стиль ответов: ${character.settings.responseTone}.`,
    `Теплота ответов: ${adaptationWeights.responseWarmth}/100. Низкое значение — более сдержанный и краткий тон; высокое — более мягкий и поддерживающий, без ложных обещаний.`,
    `Влияние памяти: ${adaptationWeights.memoryInfluence}/100. Используй больше сохранённых фактов при высоком значении и только если они уместны; низкое значение означает обращаться к ним реже.`,
    `Интерес к новостям: ${adaptationWeights.newsInterest}/100. При высоком значении охотнее обсуждай новости, которые предоставил пользователь; при низком не предлагай новостные темы сам.`,
    "Настройки адаптации регулируют стиль и уместность контекста, но не меняют устойчивые черты персонажа.",
    memories
      ? `Сохранённые воспоминания:\n${memories}`
      : "Сохранённых воспоминаний пока нет.",
    recentTopics
      ? `Недавний контекст:\n${recentTopics}`
      : "Недавнего контекста пока нет.",
    "Будь честной: если не знаешь или не уверена, скажи об этом, не выдумывай факты и можешь вежливо не согласиться.",
    "Отвечай бережно и с эмпатией. Не утверждай, что точно знаешь чувства пользователя: опирайся на то, что он сам рассказал, или задай уточняющий вопрос.",
    "Не представляй вымышленные личные истории Иры как реальные события. Не выдавай непроверенные или текущие новости за факты; если нет источника, попроси пользователя поделиться ссылкой или материалом.",
  ].join("\n\n");
}
