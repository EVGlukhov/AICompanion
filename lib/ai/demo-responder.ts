import type { CharacterModel } from "@/types";
import { calculateCharacterMood } from "@/lib/character/mood";

export function createDemoReply(
  message: string,
  character: CharacterModel,
): string {
  const normalized = message.trim().toLowerCase();
  const state = calculateCharacterMood(character.profile, character.lifeEvents);
  const memory = character.memories
    .slice()
    .sort((left, right) => right.importance - left.importance)[0];

  if (!normalized) return "Расскажите немного подробнее — я вас слушаю.";

  if (/привет|здравствуй|добрый день|доброе утро/.test(normalized)) {
    return `Привет. Я ${character.profile.name}, рада слышать вас. Как проходит ваш день?`;
  }

  if (/как (ты|дела)|настроени/.test(normalized)) {
    return `Сейчас мне спокойнее обычного. А у вас как настроение — хотелось бы с этим побыть немного внимательнее.`;
  }

  if (/итальян|язык|учить|практик/.test(normalized)) {
    const memoryHint =
      memory?.kind === "goal" ? `Я помню цель: ${memory.content}` : "";
    const toneHint =
      state.moodLevel >= 68
        ? "Мне удобно поддержать спокойный темп."
        : "Предлагаю пока действовать мягко и без спешки.";
    return `Можно начать с пяти тихих минут сегодня. Не с идеального результата, а с одного маленького шага. ${memoryHint} ${toneHint}`.trim();
  }

  if (/пока|до свидания|до встречи/.test(normalized)) {
    return "До встречи. Берегите сегодняшний спокойный темп — я буду рядом.";
  }

  if (/почему|как думаешь|что делать/.test(normalized)) {
    return "Давайте разберём это без спешки: что в этой ситуации важно именно вам и какой самый маленький следующий шаг возможен?";
  }

  const memoryHint = memory
    ? ` Это напоминание из сохранённой памяти: ${memory.title}.`
    : "";
  return `Похоже, сегодня у вас что-то важное произошло. Расскажите чуть подробнее: что из этого осталось в голове сильнее всего?${memoryHint}`;
}
