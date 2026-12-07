import type { CharacterLifeEvent } from "@/types";
import type { AppRepository } from "@/lib/persistence/repository";
import { seedCharacter } from "@/lib/character/seed-character";
import { addLifeEvent } from "@/lib/character/life-events";
import { updateMoodFromStory } from "@/lib/character/mood";
import { notifyCharacterStateUpdated } from "@/lib/character/mood-state-events";

const storyBeats = [
  {
    title: "Заметка с прогулки",
    description:
      "На прогулке Ира заметила, как вечерний свет меняет знакомый двор, и записала это наблюдение в блокнот.",
  },
  {
    title: "Новая мелодия",
    description:
      "Ира нашла мелодию со спокойным ритмом и добавила её в личный список «послушать позже».",
  },
  {
    title: "Практика итальянского",
    description:
      "Во время короткой практики итальянского Ира выписала новое для себя выражение, чтобы вернуться к нему позже.",
  },
  {
    title: "Несколько страниц",
    description:
      "Ира открыла сборник коротких рассказов и прочитала несколько страниц перед сном.",
  },
  {
    title: "Чайный эксперимент",
    description:
      "Ира попробовала заварить чай по-новому и отметила, что в следующий раз добавит меньше листьев.",
  },
  {
    title: "Маленькая деталь",
    description:
      "Во время прогулки Ира заметила интересную деталь в витрине и решила не спешить, чтобы рассмотреть её.",
  },
  {
    title: "Идея для прогулки",
    description:
      "Ира пересмотрела свои заметки и выбрала одну маленькую идею для будущей прогулки.",
  },
];

function localDateKey(date: Date): string | null {
  if (Number.isNaN(date.getTime())) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createDailyCharacterStory(
  events: CharacterLifeEvent[],
  now = new Date(),
): CharacterLifeEvent | null {
  const dayKey = localDateKey(now);
  if (!dayKey) throw new Error("Cannot create a story for an invalid date");

  const hasStoryToday = events.some(
    (event) =>
      event.type === "story" &&
      localDateKey(new Date(event.occurredAt)) === dayKey,
  );
  if (hasStoryToday) return null;

  const storyCount = events.filter((event) => event.type === "story").length;
  const beat = storyBeats[storyCount % storyBeats.length];

  return {
    id: `daily-story-${dayKey}`,
    title: `Заметка ${storyCount + 1}: ${beat.title}`,
    description: beat.description,
    type: "story",
    occurredAt: now.toISOString(),
  };
}

export async function ensureDailyCharacterStory(
  repository: AppRepository,
  profileId: string,
  now = new Date(),
) {
  const character =
    (await repository.loadCharacter(profileId)) ??
    structuredClone(seedCharacter);
  const story = createDailyCharacterStory(character.lifeEvents, now);
  if (!story) return character;

  const updatedCharacter = {
    ...character,
    state: updateMoodFromStory(character.state, story),
    lifeEvents: addLifeEvent(character.lifeEvents, story),
  };
  await repository.saveCharacter(updatedCharacter);
  notifyCharacterStateUpdated(updatedCharacter.state);
  return updatedCharacter;
}
