"use client";

import { useState } from "react";
import type { CharacterMemory } from "@/types";

export function MemoryManager({
  initialMemories,
}: {
  initialMemories: CharacterMemory[];
}) {
  const [memories, setMemories] = useState(initialMemories);

  function removeMemory(id: string) {
    setMemories((current) => current.filter((memory) => memory.id !== id));
  }

  return (
    <section className="p-4" aria-labelledby="saved-memories-title">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="saved-memories-title" className="text-sm font-bold text-ink">
          Сохранённые воспоминания
        </h2>
        <span className="text-xs text-stone-400">{memories.length}</span>
      </div>

      {memories.length === 0 ? (
        <p className="rounded-panel border border-dashed border-line p-4 text-xs text-stone-500">
          Пока нет сохранённых воспоминаний.
        </p>
      ) : (
        <div className="space-y-2">
          {memories.map((memory) => (
            <article
              key={memory.id}
              className="rounded-panel border border-line bg-white p-3"
            >
              <div className="flex items-start justify-between gap-3">
                <strong className="text-xs text-ink">{memory.title}</strong>
                <button
                  type="button"
                  onClick={() => removeMemory(memory.id)}
                  className="text-xs text-stone-400 hover:text-red-600"
                  aria-label={`Удалить воспоминание ${memory.title}`}
                >
                  Удалить
                </button>
              </div>
              <p className="mt-2 text-xs leading-5 text-stone-500">
                {memory.content}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
