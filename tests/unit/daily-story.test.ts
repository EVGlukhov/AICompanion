import { describe, expect, it } from "vitest";
import { createDailyCharacterStory } from "@/lib/character/daily-story";
import { seedCharacter } from "@/lib/character/seed-character";

describe("daily character stories", () => {
  it("creates at most one fictional story per local day", () => {
    const now = new Date("2026-12-08T12:00:00.000Z");
    const story = createDailyCharacterStory(seedCharacter.lifeEvents, now);
    if (!story) throw new Error("Expected a daily story");

    expect(story?.type).toBe("story");
    expect(story?.title).toContain("Заметка 1");
    expect(
      createDailyCharacterStory(
        [...seedCharacter.lifeEvents, story],
        new Date("2026-12-08T18:00:00.000Z"),
      ),
    ).toBeNull();
  });

  it("advances the story sequence on the next day", () => {
    const firstStory = createDailyCharacterStory(
      seedCharacter.lifeEvents,
      new Date("2026-12-08T12:00:00.000Z"),
    );
    if (!firstStory) throw new Error("Expected the first daily story");

    const nextStory = createDailyCharacterStory(
      [...seedCharacter.lifeEvents, firstStory],
      new Date("2026-12-09T12:00:00.000Z"),
    );

    expect(nextStory?.title).toContain("Заметка 2");
    expect(nextStory?.id).not.toBe(firstStory?.id);
  });
});
