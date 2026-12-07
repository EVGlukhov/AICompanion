import { describe, expect, it } from "vitest";
import { calculateCharacterMood } from "@/lib/character/mood";
import { seedCharacter } from "@/lib/character/seed-character";

describe("calculateCharacterMood", () => {
  it("returns a bounded mood state", () => {
    const state = calculateCharacterMood(
      seedCharacter.profile,
      seedCharacter.lifeEvents,
      new Date("2026-12-07T20:00:00Z"),
    );

    expect(state.moodLevel).toBeGreaterThanOrEqual(0);
    expect(state.moodLevel).toBeLessThanOrEqual(100);
    expect(state.updatedAt).toBe("2026-12-07T20:00:00.000Z");
  });
});
