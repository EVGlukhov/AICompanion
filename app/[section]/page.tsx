import Link from "next/link";
import { AdaptationSettings } from "@/components/ui/adaptation-settings";
import { NewsPage } from "@/components/news/news-page";
import { ChatLayout } from "@/components/chat/chat-layout";
import { CharacterIntroduction } from "@/components/character/character-introduction";
import { MemoryManager } from "@/components/character/memory-manager";
import { CharacterStatus } from "@/components/character/character-status";
import { AppNavigation } from "@/components/layout/app-navigation";
import {
  calculateCharacterMood,
  getCharacterMoodLabel,
} from "@/lib/character/mood";
import { seedCharacter } from "@/lib/character/seed-character";
import { ApplicationShell } from "@/components/layout/application-shell";

const sections = ["chat", "life", "news", "settings"] as const;

type Section = (typeof sections)[number];

export function generateStaticParams() {
  return sections.map((section) => ({ section }));
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: Section }>;
}) {
  const { section } = await params;
  const titles = {
    chat: "Чат",
    life: "Жизнь",
    news: "Новости",
    settings: "Настройки",
  };
  const title = titles[section];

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
      {section === "chat" ? (
        <ChatLayout />
      ) : section === "life" ? (
        <div className="h-full overflow-y-auto">
          <CharacterIntroduction character={seedCharacter} />
        </div>
      ) : section === "news" ? (
        <div className="h-full overflow-y-auto">
          <NewsPage />
        </div>
      ) : section === "settings" ? (
        <div className="h-full overflow-y-auto">
          <AdaptationSettings />
        </div>
      ) : (
        <section className="flex min-h-dvh items-center justify-center p-6">
          <div className="text-center">
            <p className="mb-2 text-xs font-bold uppercase text-stone-500">
              Раздел
            </p>
            <h1 className="font-serif text-3xl text-ink">{title}</h1>
          </div>
        </section>
      )}
    </ApplicationShell>
  );
}
