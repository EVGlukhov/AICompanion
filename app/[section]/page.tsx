import { CharacterIntroduction } from "@/components/character/character-introduction";
import { CharacterStatus } from "@/components/character/character-status";
import { AppNavigation } from "@/components/layout/app-navigation";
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
          <div className="pb-4 font-semibold">ИИ Друг</div>
          <AppNavigation />
        </div>
      }
      rightRail={
        <CharacterStatus
          name={seedCharacter.profile.name}
          mood="Спокойное"
          activity={seedCharacter.state.activity}
          moodLevel={seedCharacter.state.moodLevel}
        />
      }
      mobileNavigation={<AppNavigation variant="mobile" />}
    >
      {section === "life" ? (
        <CharacterIntroduction character={seedCharacter} />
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
