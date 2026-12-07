"use client";

import { useEffect, useRef, useState } from "react";
import type { CharacterState } from "@/types";
import { getCharacterMoodLabel, isCharacterState } from "@/lib/character/mood";
import { CHARACTER_STATE_UPDATED_EVENT } from "@/lib/character/mood-state-events";
import { createConfiguredRepository } from "@/lib/persistence/configured-repository";

type CharacterStatusProps = {
  profileId: string;
  name: string;
  initialState: CharacterState;
};

export function CharacterStatus({
  profileId,
  name,
  initialState,
}: CharacterStatusProps) {
  const [state, setState] = useState<CharacterState | null>(null);
  const [loadError, setLoadError] = useState(false);
  const repository = useRef(createConfiguredRepository());

  useEffect(() => {
    let active = true;
    let newerStateReceived = false;
    const handleStateUpdate = (event: Event) => {
      const updatedState = (event as CustomEvent<unknown>).detail;
      if (!isCharacterState(updatedState)) return;
      newerStateReceived = true;
      setState(updatedState);
    };

    window.addEventListener(CHARACTER_STATE_UPDATED_EVENT, handleStateUpdate);
    void repository.current
      .loadCharacter(profileId)
      .then((character) => {
        if (active && !newerStateReceived) {
          setState(character?.state ?? initialState);
        }
      })
      .catch((error: unknown) => {
        console.error("Unable to load the saved character mood", error);
        if (active && !newerStateReceived) {
          setState(initialState);
          setLoadError(true);
        }
      });

    return () => {
      active = false;
      window.removeEventListener(
        CHARACTER_STATE_UPDATED_EVENT,
        handleStateUpdate,
      );
    };
  }, [initialState, profileId]);

  return (
    <section className="p-4" aria-label={`Состояние персонажа ${name}`}>
      <h2 className="mb-3 text-sm font-bold text-ink">Текущее состояние</h2>
      <article className="rounded-panel border border-line bg-paper p-3">
        {state ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs text-stone-500">Настроение</span>
              <strong className="text-xs text-ink">
                {getCharacterMoodLabel(state.mood)}
              </strong>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full bg-sage-dark"
                style={{ width: `${state.moodLevel}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-5 text-stone-500">
              {state.activity}
            </p>
            {loadError ? (
              <p role="alert" className="mt-2 text-[10px] text-amber-800">
                Не удалось загрузить сохранённое настроение.
              </p>
            ) : null}
          </>
        ) : (
          <p role="status" className="text-xs text-stone-500">
            Загружаем состояние…
          </p>
        )}
      </article>
    </section>
  );
}
