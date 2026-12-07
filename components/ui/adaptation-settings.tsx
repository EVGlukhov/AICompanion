"use client";

import { useState } from "react";
import { resetPersistedData } from "@/lib/character/persistence";
import {
  resetAdaptationWeights,
  type AdaptationWeights,
} from "@/lib/adaptation/action-adaptation";

export function AdaptationSettings() {
  const [weights, setWeights] = useState(resetAdaptationWeights);

  function updateWeight(key: keyof AdaptationWeights, value: number) {
    setWeights((current) => ({ ...current, [key]: value }));
  }

  async function resetAllData() {
    if (!window.confirm("Удалить все данные собеседника и начать заново?")) {
      return;
    }

    await resetPersistedData();
    setWeights(resetAdaptationWeights());
  }

  return (
    <section className="mx-auto w-full max-w-2xl p-5 sm:p-8">
      <p className="text-xs font-bold uppercase text-stone-500">Адаптация</p>
      <h1 className="mt-2 font-serif text-3xl text-ink">
        Настройки собеседника
      </h1>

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
            onChange={(event) =>
              updateWeight("responseWarmth", Number(event.target.value))
            }
            className="mt-4 w-full accent-sage-dark"
          />
          <p className="mt-2 text-xs leading-5 text-stone-500">
            Влияет на мягкость формулировок и количество поддержки в ответах.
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
            <strong className="text-sage-dark">{weights.newsInterest}%</strong>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={weights.newsInterest}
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
          onClick={() => setWeights(resetAdaptationWeights())}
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
    </section>
  );
}
