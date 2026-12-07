import type { CharacterLifeEvent } from "@/types";

export function sortLifeEvents(
  events: CharacterLifeEvent[],
): CharacterLifeEvent[] {
  return [...events].sort(
    (left, right) =>
      new Date(right.occurredAt).getTime() -
      new Date(left.occurredAt).getTime(),
  );
}

export function addLifeEvent(
  events: CharacterLifeEvent[],
  event: CharacterLifeEvent,
): CharacterLifeEvent[] {
  if (events.some((existing) => existing.id === event.id)) return events;
  return sortLifeEvents([...events, event]);
}
