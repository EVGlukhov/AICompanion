import { MemoryManager } from "@/components/character/memory-manager";
import { CharacterStatus } from "@/components/character/character-status";
import { AppNavigation } from "@/components/layout/app-navigation";
import { ApplicationShell } from "@/components/layout/application-shell";
import {
  calculateCharacterMood,
  getCharacterMoodLabel,
} from "@/lib/character/mood";
import { seedCharacter } from "@/lib/character/seed-character";
import { StatusCard } from "@/components/ui/status-card";

const services = [
  {
    label: "Приложение",
    value: "Next.js 16",
    detail: "Настроены App Router и статическая сборка",
    tone: "ready" as const,
  },
  {
    label: "Язык",
    value: "TypeScript",
    detail: "Включена строгая проверка типов",
    tone: "ready" as const,
  },
  {
    label: "ИИ-слой",
    value: "Демо режим",
    detail: "Учётные данные GigaChat пока не нужны",
  },
  {
    label: "Хранение",
    value: "Локальное",
    detail: "Интеграция Supabase запланирована",
  },
];

export default function HomePage() {
  return (
    <ApplicationShell
      sidebar={
        <div className="flex h-full flex-col p-4">
          <div className="pb-4 font-semibold">Живой собеседник</div>
          <AppNavigation />
        </div>
      }
      rightRail={
        <>
          <CharacterStatus
            name={seedCharacter.profile.name}
            mood={getCharacterMoodLabel(
              calculateCharacterMood(
                seedCharacter.profile,
                seedCharacter.lifeEvents,
              ).mood,
            )}
            activity={
              calculateCharacterMood(
                seedCharacter.profile,
                seedCharacter.lifeEvents,
              ).activity
            }
            moodLevel={
              calculateCharacterMood(
                seedCharacter.profile,
                seedCharacter.lifeEvents,
              ).moodLevel
            }
          />
          <MemoryManager initialMemories={seedCharacter.memories} />
        </>
      }
      mobileNavigation={<AppNavigation variant="mobile" />}
    >
      <section
        className="mx-auto my-auto w-full max-w-[920px] rounded-shell border border-stone-300/60 bg-paper p-5 shadow-shell sm:p-7"
        aria-labelledby="health-title"
      >
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="mb-1.5 text-xs font-bold uppercase text-stone-500">
              Состояние системы
            </p>
            <h1
              id="health-title"
              className="font-serif text-3xl font-semibold text-stone-900 sm:text-[42px]"
            >
              Живой собеседник
            </h1>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-900">
            <span
              className="size-2 rounded-full bg-emerald-600 ring-4 ring-emerald-100"
              aria-hidden="true"
            />
            Работает
          </span>
        </header>

        <p className="my-5 max-w-xl leading-6 text-stone-500">
          Проект готов к работе и адаптивным уровням приложения.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {services.map((service) => (
            <StatusCard key={service.label} {...service} />
          ))}
        </div>

        <footer className="mt-4 flex flex-col gap-2 border-t border-stone-200 pt-4 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <span>Среда: локальная демоверсия</span>
          <span>Сборка: разработка</span>
        </footer>
      </section>
    </ApplicationShell>
  );
}
