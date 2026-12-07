type CharacterStatusProps = {
  name: string;
  mood: string;
  activity: string;
  moodLevel: number;
};

export function CharacterStatus({
  name,
  mood,
  activity,
  moodLevel,
}: CharacterStatusProps) {
  const safeLevel = Math.max(0, Math.min(100, moodLevel));

  return (
    <section className="p-4" aria-label={`Состояние персонажа ${name}`}>
      <h2 className="mb-3 text-sm font-bold text-ink">Текущее состояние</h2>
      <article className="rounded-panel border border-line bg-paper p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-stone-500">Настроение</span>
          <strong className="text-xs text-ink">{mood}</strong>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-200">
          <div
            className="h-full rounded-full bg-sage-dark"
            style={{ width: `${safeLevel}%` }}
          />
        </div>
        <p className="mt-3 text-xs leading-5 text-stone-500">{activity}</p>
      </article>
    </section>
  );
}
