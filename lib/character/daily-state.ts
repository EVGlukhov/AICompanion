import type { CharacterMood, CharacterState } from "@/types";
import { calculateCharacterMood } from "./mood";
import type { CharacterLifeEvent, CharacterProfile } from "@/types";

export function advanceCharacterDay(
  profile: CharacterProfile,
  state: CharacterState,
  events: CharacterLifeEvent[],
  now = new Date(),
): CharacterState {
  const baseline = calculateCharacterMood(profile, [], now);
  const drift = baseline.moodLevel - state.moodLevel;
  const nextLevel = Math.max(
    0,
    Math.min(100, state.moodLevel + Math.sign(drift)),
  );

  let mood: CharacterMood = state.mood;
  if (nextLevel >= 82) mood = "energized";
  else if (nextLevel >= 68) mood = "content";
  else if (nextLevel >= 48) mood = "calm";
  else mood = "tired";

  const recentPositiveEvent = events.some(
    (event) =>
      event.type === "goal" ||
      event.type === "milestone" ||
      event.type === "conversation",
  );

  return {
    mood,
    moodLevel: nextLevel,
    activity:
      recentPositiveEvent || nextLevel >= 68
        ? "Спокойна, любопытна и готова к общению"
        : "Нуждается в спокойном темпе общения",
    updatedAt: now.toISOString(),
  };
}
