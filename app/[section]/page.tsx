import { AppNavigation } from "@/components/layout/app-navigation";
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
  const title = section.charAt(0).toUpperCase() + section.slice(1);

  return (
    <ApplicationShell
      sidebar={
        <div className="flex h-full flex-col p-4">
          <div className="pb-4 font-semibold">Nearby</div>
          <AppNavigation />
        </div>
      }
      rightRail={
        <div className="p-4 text-sm text-stone-500">Current state</div>
      }
      mobileNavigation={<AppNavigation variant="mobile" />}
    >
      <section className="flex min-h-dvh items-center justify-center p-6">
        <div className="text-center">
          <p className="mb-2 text-xs font-bold uppercase text-stone-500">
            Section
          </p>
          <h1 className="font-serif text-3xl text-ink">{title}</h1>
        </div>
      </section>
    </ApplicationShell>
  );
}
