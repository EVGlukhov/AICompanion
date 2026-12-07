"use client";

import { useState } from "react";
import clsx from "clsx";
import type { NewsScope } from "@/types";
import { seedNews } from "@/lib/news/seed-news";
import { seedCharacter } from "@/lib/character/seed-character";
import { filterNewsByInterests } from "@/lib/news/filter-news";
import { adaptNewsInterests } from "@/lib/news/adapt-news";

export function NewsPage() {
  const [scope, setScope] = useState<NewsScope>("local");
  const [interests, setInterests] = useState(seedCharacter.profile.interests);
  const items = filterNewsByInterests(
    seedNews.filter((item) => item.scope === scope),
    interests,
  );

  return (
    <section className="mx-auto w-full max-w-3xl p-5 sm:p-8">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase text-stone-500">Для Иры</p>
          <h1 className="mt-2 font-serif text-3xl text-ink">Новости</h1>
        </div>
        <div className="flex rounded-xl border border-line bg-white p-1">
          {(["local", "country"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setScope(option)}
              className={clsx("rounded-lg px-3 py-2 text-xs font-bold", {
                "bg-ink text-white": scope === option,
                "text-stone-500": scope !== option,
              })}
            >
              {option === "local" ? "Рядом" : "По стране"}
            </button>
          ))}
        </div>
      </header>

      <div className="mt-6 space-y-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-panel border border-line bg-white p-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase text-sage-dark">
                  {item.location}
                </p>
                <h2 className="mt-2 text-sm font-bold leading-5 text-ink">
                  {item.title}
                </h2>
              </div>
              <time
                dateTime={item.publishedAt}
                className="shrink-0 text-[10px] text-stone-400"
              >
                {new Date(item.publishedAt).toLocaleDateString("ru-RU")}
              </time>
            </div>
            <p className="mt-3 text-xs leading-5 text-stone-500">
              {item.summary}
            </p>
            <a
              href={item.originalUrl}
              onClick={() =>
                setInterests((current) =>
                  adaptNewsInterests(current, item.interests),
                )
              }
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex text-xs font-bold text-sage-dark hover:underline"
            >
              Открыть в источнике: {item.source.name}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
