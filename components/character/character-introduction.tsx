"use client";

import { useEffect, useRef, useState } from "react";
import type { CharacterLifeEvent, CharacterModel } from "@/types";
import { ensureDailyCharacterStory } from "@/lib/character/daily-story";
import { createConfiguredRepository } from "@/lib/persistence/configured-repository";
import { LifeEventsHistory } from "./life-events-history";

export function CharacterIntroduction({
  character,
}: {
  character: CharacterModel;
}) {
  const [lifeEvents, setLifeEvents] = useState<CharacterLifeEvent[] | null>(
    null,
  );
  const [historyError, setHistoryError] = useState(false);
  const repository = useRef(createConfiguredRepository());

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const currentCharacter = await ensureDailyCharacterStory(
          repository.current,
          character.profile.id,
        );

        if (active) setLifeEvents(currentCharacter.lifeEvents);
      } catch (error) {
        console.error("Unable to load daily character stories", error);
        if (active) setHistoryError(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [character]);

  return (
    <article className="mx-auto w-full max-w-3xl p-5 sm:p-8">
      <header>
        <p className="text-xs font-bold uppercase text-stone-500">
          Познакомимся
        </p>
        <h1 className="mt-2 font-serif text-4xl text-ink">
          {character.profile.name}
        </h1>
      </header>

      <p className="mt-5 max-w-2xl leading-7 text-stone-600">
        {character.profile.biography}
      </p>

      <section className="mt-8" aria-labelledby="traits-title">
        <h2 id="traits-title" className="text-sm font-bold text-ink">
          Черты характера
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {character.profile.traits.map((trait) => (
            <article
              key={trait.id}
              className="rounded-panel border border-line bg-white p-4"
            >
              <strong className="text-sm text-ink">{trait.label}</strong>
              <p className="mt-2 text-xs leading-5 text-stone-500">
                {trait.description}
              </p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-sage-dark"
                  style={{ width: `${trait.intensity}%` }}
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      {lifeEvents ? (
        <LifeEventsHistory events={lifeEvents} />
      ) : historyError ? (
        <p role="alert" className="mt-8 text-sm text-red-700">
          Не удалось загрузить и сохранить историю Иры.
        </p>
      ) : (
        <p role="status" className="mt-8 text-sm text-stone-500">
          Загружаем историю Иры…
        </p>
      )}

      <section className="mt-8" aria-labelledby="interests-title">
        <h2 id="interests-title" className="text-sm font-bold text-ink">
          Интересы
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {character.profile.interests.map((interest) => (
            <span
              key={interest}
              className="rounded-full border border-line bg-white px-3 py-1.5 text-xs text-stone-600"
            >
              {interest}
            </span>
          ))}
        </div>
      </section>
    </article>
  );
}
