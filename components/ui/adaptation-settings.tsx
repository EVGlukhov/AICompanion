"use client";

import { useEffect, useRef, useState } from "react";
import { resetPersistedData } from "@/lib/character/persistence";
import {
  resetAdaptationWeights,
  type AdaptationWeights,
} from "@/lib/adaptation/action-adaptation";
import { createConfiguredRepository } from "@/lib/persistence/configured-repository";
import { seedCharacter } from "@/lib/character/seed-character";

type PersistenceStatus =
  "loading" | "saved" | "saving" | "error" | "load-error";

export function AdaptationSettings() {
  const [weights, setWeights] = useState(resetAdaptationWeights);
  const [status, setStatus] = useState<PersistenceStatus>("loading");
  const repository = useRef(createConfiguredRepository());
  const weightsRef = useRef(weights);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const saveRevision = useRef(0);

  function enqueueSave(nextWeights: AdaptationWeights, revision: number) {
    saveQueue.current = saveQueue.current
      .then(() =>
        repository.current.saveAdaptationWeights(
          seedCharacter.profile.id,
          nextWeights,
        ),
      )
      .then(() => {
        if (revision === saveRevision.current) setStatus("saved");
      })
      .catch((error: unknown) => {
        console.error("Unable to save adaptation settings", error);
        if (revision === saveRevision.current) setStatus("error");
      });
  }

  useEffect(() => {
    let active = true;
    void repository.current
      .loadAdaptationWeights(seedCharacter.profile.id)
      .then((loadedWeights) => {
        if (!active) return;
        weightsRef.current = loadedWeights;
        setWeights(loadedWeights);
        setStatus("saved");
      })
      .catch((error: unknown) => {
        console.error("Unable to load adaptation settings", error);
        if (active) setStatus("load-error");
      });

    return () => {
      active = false;
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  function scheduleSave(nextWeights: AdaptationWeights) {
    const revision = ++saveRevision.current;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setStatus("saving");
    saveTimer.current = setTimeout(() => {
      saveTimer.current = null;
      enqueueSave(nextWeights, revision);
    }, 350);
  }

  function flushScheduledSave() {
    if (!saveTimer.current) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = null;
    enqueueSave(weightsRef.current, saveRevision.current);
  }

  function applyWeights(nextWeights: AdaptationWeights) {
    weightsRef.current = nextWeights;
    setWeights(nextWeights);
    scheduleSave(nextWeights);
  }

  function updateWeight(key: keyof AdaptationWeights, value: number) {
    applyWeights({ ...weightsRef.current, [key]: value });
  }

  async function resetAllData() {
    if (!window.confirm("Удалить все данные собеседника и начать заново?")) {
      return;
    }

    try {
      await resetPersistedData();
      applyWeights(resetAdaptationWeights());
    } catch (error) {
      console.error("Unable to reset persisted data", error);
      setStatus("error");
    }
  }

  const settingsReady = status !== "loading" && status !== "load-error";

  return (
    <section className="mx-auto w-full max-w-2xl p-5 sm:p-8">
      <p className="text-xs font-bold uppercase text-stone-500">Адаптация</p>
      <h1 className="mt-2 font-serif text-3xl text-ink">
        Настройки собеседника
      </h1>
      <p
        role={
          status === "error" || status === "load-error" ? "alert" : "status"
        }
        aria-live="polite"
        className={`mt-3 text-xs ${
          status === "error" || status === "load-error"
            ? "text-red-700"
            : "text-stone-500"
        }`}
      >
        {status === "loading"
          ? "Загружаем настройки…"
          : status === "saving"
            ? "Сохраняем…"
            : status === "saved"
              ? "Настройки сохранены"
              : status === "load-error"
                ? "Не удалось загрузить настройки. Проверьте подключение и попробуйте обновить страницу."
                : "Не удалось сохранить настройки. Проверьте подключение и повторите изменение."}
      </p>

      {settingsReady ? (
        <>
          <div className="mt-6 space-y-3">
            <label className="block rounded-panel border border-line bg-white p-4">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-ink">Теплота ответа</span>
                <strong className="text-sage-dark">
                  {weights.responseWarmth}%
                </strong>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={weights.responseWarmth}
                onBlur={flushScheduledSave}
                onChange={(event) =>
                  updateWeight("responseWarmth", Number(event.target.value))
                }
                className="mt-4 w-full accent-sage-dark"
              />
              <p className="mt-2 text-xs leading-5 text-stone-500">
                Влияет на мягкость формулировок и количество поддержки в
                ответах.
              </p>
            </label>

            <label className="block rounded-panel border border-line bg-white p-4">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-ink">Влияние памяти</span>
                <strong className="text-sage-dark">
                  {weights.memoryInfluence}%
                </strong>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={weights.memoryInfluence}
                onBlur={flushScheduledSave}
                onChange={(event) =>
                  updateWeight("memoryInfluence", Number(event.target.value))
                }
                className="mt-4 w-full accent-sage-dark"
              />
              <p className="mt-2 text-xs leading-5 text-stone-500">
                Определяет, как часто сохранённые факты учитываются в разговоре.
              </p>
            </label>

            <label className="block rounded-panel border border-line bg-white p-4">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-ink">Интерес к новостям</span>
                <strong className="text-sage-dark">
                  {weights.newsInterest}%
                </strong>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={weights.newsInterest}
                onBlur={flushScheduledSave}
                onChange={(event) =>
                  updateWeight("newsInterest", Number(event.target.value))
                }
                className="mt-4 w-full accent-sage-dark"
              />
              <p className="mt-2 text-xs leading-5 text-stone-500">
                Настраивает подбор тем новостей по явно выбранным интересам.
              </p>
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyWeights(resetAdaptationWeights())}
              className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-bold text-ink"
            >
              Сбросить параметры
            </button>
            <button
              type="button"
              onClick={() => void resetAllData()}
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-bold text-red-700"
            >
              Сбросить все данные
            </button>
          </div>
        </>
      ) : status === "loading" ? (
        <div aria-hidden="true" className="mt-6 space-y-3">
          <div className="h-28 rounded-panel border border-line bg-white p-4">
            <div className="h-4 w-2/5 rounded bg-stone-100" />
            <div className="mt-5 h-2 rounded bg-stone-100" />
            <div className="mt-3 h-3 w-4/5 rounded bg-stone-100" />
          </div>
          <div className="h-28 rounded-panel border border-line bg-white p-4">
            <div className="h-4 w-2/5 rounded bg-stone-100" />
            <div className="mt-5 h-2 rounded bg-stone-100" />
            <div className="mt-3 h-3 w-4/5 rounded bg-stone-100" />
          </div>
          <div className="h-28 rounded-panel border border-line bg-white p-4">
            <div className="h-4 w-2/5 rounded bg-stone-100" />
            <div className="mt-5 h-2 rounded bg-stone-100" />
            <div className="mt-3 h-3 w-4/5 rounded bg-stone-100" />
          </div>
        </div>
      ) : null}
    </section>
  );
}
