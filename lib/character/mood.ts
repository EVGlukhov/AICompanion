import type {
  CharacterLifeEvent,
  CharacterMood,
  CharacterProfile,
  CharacterState,
} from "@/types";

export type ConversationMoodUpdate = {
  state: CharacterState;
  event: CharacterLifeEvent;
};

function moodForLevel(level: number): CharacterMood {
  if (level >= 82) return "energized";
  if (level >= 68) return "content";
  if (level >= 48) return "calm";
  return "tired";
}

export function calculateCharacterMood(
  profile: CharacterProfile,
  events: CharacterLifeEvent[],
  now = new Date(),
): CharacterState {
  const support =
    profile.traits.find((trait) => trait.id === "supportive")?.intensity ?? 50;
  const calm =
    profile.traits.find((trait) => trait.id === "calm")?.intensity ?? 50;

  let level = Math.round((support + calm) / 2);

  for (const event of events) {
    if (event.type === "goal" || event.type === "milestone") level += 4;
    if (event.type === "conversation") level += 2;
    if (event.type === "mood") level -= 3;
  }

  level = Math.max(0, Math.min(100, level));
  const mood = moodForLevel(level);

  const activity =
    level >= 68
      ? "Спокойна, любопытна и готова к общению"
      : "Нуждается в спокойном темпе общения";

  return {
    mood,
    moodLevel: level,
    activity,
    updatedAt: now.toISOString(),
  };
}

export function updateMoodFromConversation(
  state: CharacterState,
  message: string,
  messageId: string,
  now = new Date(),
): ConversationMoodUpdate | null {
  const positive =
    /мне\s+(?:(?:сегодня|сейчас)\s+)?(?:стало\s+)?(?:хорошо|радостно|спокойно|легче)|я\s+(?:рад(?:а)?|счастлив(?:а)?|доволен|довольна)(?:\s|[,.!?]|$)/iu.test(
      message,
    );
  const difficult =
    /мне\s+(?:(?:сегодня|сейчас)\s+)?(?:стало\s+)?(?:грустно|тревожно|страшно|плохо|тяжело|одиноко|не по себе)|я\s+(?:устал(?:а)?|тревожусь|боюсь|расстроен(?:а)?|злюсь|подавлен(?:а)?)(?:\s|[,.!?]|$)/iu.test(
      message,
    );

  if (positive === difficult) return null;

  const moodLevel = Math.max(
    0,
    Math.min(100, state.moodLevel + (positive ? 4 : -4)),
  );
  const occurredAt = now.toISOString();

  return {
    state: {
      mood: moodForLevel(moodLevel),
      moodLevel,
      activity: positive
        ? "Откликается на хорошее самочувствие, о котором рассказал пользователь"
        : "Слушает внимательно и выбирает спокойный темп",
      updatedAt: occurredAt,
    },
    event: {
      id: `conversation-mood-${messageId}`,
      title: positive
        ? "Ира откликнулась на хорошее самочувствие"
        : "Ира выбрала внимательный темп",
      description: positive
        ? "Пользователь прямо поделился хорошим самочувствием. Настроение Иры немного улучшилось."
        : "Пользователь прямо рассказал, что ему непросто. Ира стала внимательнее и выбрала спокойный темп.",
      type: "mood",
      occurredAt,
    },
  };
}

export function updateMoodFromStory(
  state: CharacterState,
  event: CharacterLifeEvent,
): CharacterState {
  const moodLevel = Math.max(0, Math.min(100, state.moodLevel + 2));
  return {
    mood: moodForLevel(moodLevel),
    moodLevel,
    activity: `Настроение немного улучшилось после события «${event.title}».`,
    updatedAt: event.occurredAt,
  };
}

export function isCharacterState(value: unknown): value is CharacterState {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.mood === "string" &&
    [
      "calm",
      "content",
      "curious",
      "tired",
      "focused",
      "sad",
      "energized",
    ].includes(candidate.mood) &&
    typeof candidate.moodLevel === "number" &&
    Number.isInteger(candidate.moodLevel) &&
    candidate.moodLevel >= 0 &&
    candidate.moodLevel <= 100 &&
    typeof candidate.activity === "string" &&
    typeof candidate.updatedAt === "string" &&
    !Number.isNaN(Date.parse(candidate.updatedAt))
  );
}

export function getCharacterMoodLabel(mood: CharacterMood): string {
  const labels: Record<CharacterMood, string> = {
    calm: "Спокойное",
    content: "Удовлетворённое",
    curious: "Любопытное",
    tired: "Уставшее",
    focused: "Сосредоточенное",
    sad: "Грустное",
    energized: "Энергичное",
  };

  return labels[mood];
}
