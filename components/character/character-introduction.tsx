import type { CharacterModel } from "@/types";
import { LifeEventsHistory } from "./life-events-history";

export function CharacterIntroduction({
  character,
}: {
  character: CharacterModel;
}) {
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

      <LifeEventsHistory events={character.lifeEvents} />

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
