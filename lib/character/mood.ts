import type {
  CharacterLifeEvent,
  CharacterMood,
  CharacterProfile,
  CharacterState,
} from "@/types";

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

  let mood: CharacterMood = "calm";
  if (level >= 82) mood = "energized";
  else if (level >= 68) mood = "content";
  else if (level >= 48) mood = "calm";
  else mood = "tired";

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
