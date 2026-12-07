import type { CharacterLifeEvent } from "@/types";
import { sortLifeEvents } from "@/lib/character/life-events";

const labels: Record<CharacterLifeEvent["type"], string> = {
  memory: "Память",
  conversation: "Разговор",
  mood: "Настроение",
  goal: "Цель",
  milestone: "Веха",
  story: "Вымышленная история",
};

export function LifeEventsHistory({
  events,
}: {
  events: CharacterLifeEvent[];
}) {
  const chronological = sortLifeEvents(events);

  return (
    <section className="mt-8" aria-labelledby="life-events-title">
      <h2 id="life-events-title" className="text-sm font-bold text-ink">
        История жизни
      </h2>
      <p className="mt-2 text-xs leading-5 text-stone-500">
        Личные истории Иры вымышлены и не являются новостями или проверенными
        событиями. Новая заметка появляется не чаще раза в день при открытии
        чата или этого раздела.
      </p>
      <ol className="mt-3 space-y-3">
        {chronological.map((event) => (
          <li
            key={event.id}
            className="rounded-panel border border-line bg-white p-4"
          >
            <div className="flex items-start justify-between gap-4">
              <strong className="text-sm text-ink">{event.title}</strong>
              <span className="rounded-full bg-sage/20 px-2 py-1 text-[10px] font-bold text-sage-dark">
                {labels[event.type]}
              </span>
            </div>
            <p className="mt-2 text-xs leading-5 text-stone-500">
              {event.description}
            </p>
            <time
              dateTime={event.occurredAt}
              className="mt-3 block text-[10px] text-stone-400"
            >
              {new Date(event.occurredAt).toLocaleString("ru-RU")}
            </time>
          </li>
        ))}
      </ol>
    </section>
  );
}
