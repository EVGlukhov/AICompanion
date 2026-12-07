import type { CharacterModel, CharacterState } from "@/types";
import { calculateCharacterMood } from "@/lib/character/mood";
import {
  seedAdaptationWeights,
  type AdaptationWeights,
} from "@/lib/adaptation/action-adaptation";

export function createDemoReply(
  message: string,
  character: CharacterModel,
  adaptationWeights: AdaptationWeights = seedAdaptationWeights,
  moodState?: CharacterState,
): string {
  const normalized = message.trim().toLowerCase();
  const state =
    moodState ??
    calculateCharacterMood(character.profile, character.lifeEvents);
  const memory = character.memories
    .slice()
    .sort((left, right) => right.importance - left.importance)[0];
  const relevantMemory =
    adaptationWeights.memoryInfluence > 0 ? memory : undefined;
  const isWarm = adaptationWeights.responseWarmth >= 60;
  const moodTone =
    state.moodLevel < 48
      ? "Я сегодня чуть более уставшая, поэтому давай без спешки."
      : state.moodLevel >= 82
        ? "Я сегодня в бодром настроении."
        : "Я настроена на спокойный разговор.";

  if (!normalized) return "Расскажите немного подробнее — я вас слушаю.";

  if (/привет|здравствуй|добрый день|доброе утро/.test(normalized)) {
    return isWarm
      ? `Привет! Я ${character.profile.name}. ${moodTone} Как проходит день?`
      : `Привет. Я ${character.profile.name}. ${moodTone}`;
  }

  if (/как (ты|дела)|настроени/.test(normalized)) {
    return isWarm
      ? "У меня спокойный настрой, спасибо, что спросил. А у тебя как настроение? Не хочу предполагать за тебя."
      : "У меня спокойный настрой. А у тебя?";
  }

  if (/новост|что происходит|что случилось в/.test(normalized)) {
    return adaptationWeights.newsInterest >= 50
      ? "Я не подключена к проверенной ленте новостей и не хочу придумывать факты. Пришли ссылку или новость — обсудим её вместе."
      : "У меня нет проверенных текущих новостей. Если есть конкретная тема или ссылка, я помогу её обсудить.";
  }

  if (/итальян|язык|учить|практик/.test(normalized)) {
    const memoryHint =
      relevantMemory?.kind === "goal"
        ? `Я помню цель: ${relevantMemory.content}`
        : "";
    return `Можно начать с пяти тихих минут сегодня. Не с идеального результата, а с одного маленького шага. ${memoryHint} ${moodTone}`.trim();
  }

  if (/пока|до свидания|до встречи/.test(normalized)) {
    return "До встречи. Берегите сегодняшний спокойный темп — я буду рядом.";
  }

  if (/почему|как думаешь|что делать/.test(normalized)) {
    return "Давайте разберём это без спешки: что в этой ситуации важно именно вам и какой самый маленький следующий шаг возможен?";
  }

  const memoryHint = relevantMemory
    ? ` Если это уместно, могу учесть сохранённое: ${relevantMemory.title}.`
    : "";
  return isWarm
    ? `${moodTone} Я не хочу делать выводы за тебя. Расскажешь, что сейчас для тебя важнее всего? Я постараюсь внимательно разобраться вместе с тобой.${memoryHint}`
    : `${moodTone} Я пока не знаю контекста. Расскажи подробнее, что для тебя важно.${memoryHint}`;
}
