import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  MessageCircle,
  Newspaper,
  Sparkles,
  Sun,
} from "lucide-react";
import { MemoryManager } from "@/components/character/memory-manager";
import { CharacterStatus } from "@/components/character/character-status";
import { AppNavigation } from "@/components/layout/app-navigation";
import { ApplicationShell } from "@/components/layout/application-shell";
import {
  calculateCharacterMood,
  getCharacterMoodLabel,
} from "@/lib/character/mood";
import { seedCharacter } from "@/lib/character/seed-character";

const destinations = [
  {
    label: "Поговорить",
    detail: "Начни с того, что сейчас на уме.",
    href: "/chat/",
    icon: MessageCircle,
  },
  {
    label: "Узнать Иру",
    detail: "История, характер и маленькие события.",
    href: "/life/",
    icon: BookOpenText,
  },
  {
    label: "Найти вдохновение",
    detail: "Новости и темы для нового разговора.",
    href: "/news/",
    icon: Newspaper,
  },
];

export default function HomePage() {
  const mood = calculateCharacterMood(
    seedCharacter.profile,
    seedCharacter.lifeEvents,
  );
  const memory = seedCharacter.memories[0];

  return (
    <ApplicationShell
      sidebar={
        <div className="flex h-full flex-col p-4">
          <Link
            href="/"
            className="pb-4 font-semibold text-ink transition hover:text-sage-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-dark"
          >
            Живой собеседник
          </Link>
          <AppNavigation />
        </div>
      }
      rightRail={
        <>
          <CharacterStatus
            name={seedCharacter.profile.name}
            mood={getCharacterMoodLabel(mood.mood)}
            activity={mood.activity}
            moodLevel={mood.moodLevel}
          />
          <MemoryManager initialMemories={seedCharacter.memories} />
        </>
      }
      mobileNavigation={<AppNavigation variant="mobile" />}
    >
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col gap-8 px-5 py-7 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
        <section
          className="relative isolate grid overflow-hidden rounded-[2rem] border border-[#dfe4da] bg-[#f2f3eb] shadow-[0_24px_70px_rgba(60,66,61,0.10)] lg:min-h-[420px] lg:grid-cols-[1.08fr_0.92fr]"
          aria-labelledby="welcome-title"
        >
          <div className="relative z-10 flex flex-col items-start justify-center p-6 sm:p-9 lg:p-11">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d9e1d5] bg-white/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#667967]">
              <Sparkles size={14} aria-hidden="true" />
              Тихое место для разговора
            </p>
            <h1
              id="welcome-title"
              className="max-w-xl font-serif text-[2.6rem] font-semibold leading-[1.06] tracking-[-0.04em] text-ink sm:text-5xl xl:text-[3.5rem]"
            >
              Иногда достаточно просто начать.
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-6 text-stone-600 sm:text-base sm:leading-7">
              Я Ира. Здесь можно поделиться тем, что волнует, сохранить важное
              или просто провести пару спокойных минут вместе.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/chat/"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-white transition hover:bg-[#303835] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Поговорить с Ирой
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <Link
                href="/life/"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-ink transition hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Познакомиться ближе
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="relative min-h-[300px] overflow-hidden sm:min-h-[340px] lg:min-h-full">
            <div
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_34%,#f8e7c7_0%,#e5e9d8_39%,#dce6df_74%)]"
              aria-hidden="true"
            />
            <div
              className="absolute -right-12 -top-20 size-72 rounded-full border border-white/60 sm:size-96"
              aria-hidden="true"
            />
            <div
              className="absolute right-8 top-8 grid size-48 place-items-center rounded-full bg-[#edc9a7]/80 shadow-[0_20px_60px_rgba(131,105,73,0.12)] sm:right-12 sm:top-10 sm:size-56"
              aria-hidden="true"
            >
              <div className="grid size-32 place-items-center rounded-full border border-white/70 bg-[#f5e1c4]/80 sm:size-36">
                <Sun className="text-[#8f7956]" size={56} strokeWidth={1.1} />
              </div>
            </div>
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/80 bg-white/80 p-4 shadow-[0_14px_40px_rgba(60,66,61,0.12)] backdrop-blur-sm sm:bottom-8 sm:left-8 sm:right-8 sm:p-5">
              <p className="font-serif text-lg leading-6 text-ink sm:text-xl">
                «Маленький шаг тоже считается».
              </p>
              <div className="mt-4 flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-[#dce6dc] font-serif text-lg font-semibold text-[#536753]">
                  И
                </span>
                <div>
                  <p className="text-xs font-bold text-ink">Ира</p>
                  <p className="mt-0.5 text-[11px] text-stone-500">
                    рядом, без спешки
                  </p>
                </div>
                <span className="ml-auto size-2 rounded-full bg-[#7e9b7c]" />
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="destinations-title">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">
                Твоё пространство
              </p>
              <h2
                id="destinations-title"
                className="mt-1 font-serif text-2xl font-semibold text-ink"
              >
                Выбери свой ритм
              </h2>
            </div>
            <span className="hidden text-xs text-stone-500 sm:block">
              Можно начать с любого места
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {destinations.map((destination) => {
              const Icon = destination.icon;
              return (
                <Link
                  key={destination.href}
                  href={destination.href}
                  className="group rounded-2xl border border-line bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#c5d2c2] hover:shadow-[0_12px_30px_rgba(60,66,61,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:p-5"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-[#edf1e9] text-[#667967] transition group-hover:bg-[#dfe9dc]">
                    <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="mt-4 flex items-center justify-between gap-2 font-semibold text-ink">
                    {destination.label}
                    <ArrowUpRight
                      size={16}
                      className="text-stone-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-1.5 block text-xs leading-5 text-stone-500">
                    {destination.detail}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {memory ? (
          <aside className="flex flex-col gap-4 rounded-2xl border border-[#e7dfce] bg-[#f5f0e5] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#8b7858]">
                Маленький шаг на сегодня
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-ink">
                {memory.title}
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-stone-600">
                {memory.content}
              </p>
            </div>
            <Link
              href="/chat/"
              className="inline-flex shrink-0 items-center gap-2 self-start text-sm font-semibold text-ink underline decoration-[#b4a98e] underline-offset-4 hover:decoration-ink sm:self-center"
            >
              Обсудить с Ирой
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </aside>
        ) : null}
      </div>
    </ApplicationShell>
  );
}
