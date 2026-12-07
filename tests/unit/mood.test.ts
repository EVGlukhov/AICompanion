import { describe, expect, it } from "vitest";
import {
  calculateCharacterMood,
  updateMoodFromConversation,
  updateMoodFromStory,
} from "@/lib/character/mood";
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

  it("responds only to explicit first-person positive or difficult signals", () => {
    const now = new Date("2026-12-08T12:00:00.000Z");
    const positive = updateMoodFromConversation(
      seedCharacter.state,
      "Мне сегодня стало хорошо",
      "positive-message",
      now,
    );
    const difficult = updateMoodFromConversation(
      seedCharacter.state,
      "Я устала и мне тревожно",
      "difficult-message",
      now,
    );

    expect(positive?.state.moodLevel).toBe(seedCharacter.state.moodLevel + 4);
    expect(positive?.event.type).toBe("mood");
    expect(difficult?.state.moodLevel).toBe(seedCharacter.state.moodLevel - 4);
    expect(difficult?.event.description).toContain(
      "Пользователь прямо рассказал",
    );
  });

  it("leaves mood unchanged for ambiguous or other-person feelings", () => {
    const now = new Date("2026-12-08T12:00:00.000Z");
    expect(
      updateMoodFromConversation(
        seedCharacter.state,
        "Как-то странно прошёл день",
        "ambiguous-message",
        now,
      ),
    ).toBeNull();
    expect(
      updateMoodFromConversation(
        seedCharacter.state,
        "Моему другу грустно",
        "other-person-message",
        now,
      ),
    ).toBeNull();
  });

  it("does not stack conflicting signals and keeps mood within bounds", () => {
    const now = new Date("2026-12-08T12:00:00.000Z");
    expect(
      updateMoodFromConversation(
        seedCharacter.state,
        "Мне хорошо, но мне тревожно",
        "conflicting-message",
        now,
      ),
    ).toBeNull();
    expect(
      updateMoodFromConversation(
        { ...seedCharacter.state, moodLevel: 99 },
        "Я рада",
        "upper-bound-message",
        now,
      )?.state.moodLevel,
    ).toBe(100);
    expect(
      updateMoodFromConversation(
        { ...seedCharacter.state, moodLevel: 1 },
        "Мне грустно",
        "lower-bound-message",
        now,
      )?.state.moodLevel,
    ).toBe(0);
  });

  it("lets a fictional daily story gently lift mood and records its cause", () => {
    const event = {
      id: "daily-story-2026-12-08",
      title: "Заметка 1: Новая мелодия",
      description: "Ира нашла мелодию.",
      type: "story" as const,
      occurredAt: "2026-12-08T12:00:00.000Z",
    };

    const updatedState = updateMoodFromStory(seedCharacter.state, event);

    expect(updatedState.moodLevel).toBe(seedCharacter.state.moodLevel + 2);
    expect(updatedState.activity).toContain(event.title);
    expect(updatedState.updatedAt).toBe(event.occurredAt);
  });
});
