import { AppNavigation } from "@/components/layout/app-navigation";
import { ApplicationShell } from "@/components/layout/application-shell";
import { StatusCard } from "@/components/ui/status-card";

const services = [
  {
    label: "Application",
    value: "Next.js 16",
    detail: "App Router and static export are configured",
    tone: "ready" as const,
  },
  {
    label: "Language",
    value: "TypeScript",
    detail: "Strict type checking is active",
    tone: "ready" as const,
  },
  {
    label: "AI layer",
    value: "Demo mode",
    detail: "GigaChat credentials are not required yet",
  },
  {
    label: "Persistence",
    value: "Local fallback",
    detail: "Supabase integration is planned",
  },
];

export default function HomePage() {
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
      <section
        className="mx-auto my-auto w-full max-w-[920px] rounded-shell border border-stone-300/60 bg-paper p-5 shadow-shell sm:p-7"
        aria-labelledby="health-title"
      >
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="mb-1.5 text-xs font-bold uppercase text-stone-500">
              System status
            </p>
            <h1
              id="health-title"
              className="font-serif text-3xl font-semibold text-stone-900 sm:text-[42px]"
            >
              AI Companion: Nearby
            </h1>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-900">
            <span
              className="size-2 rounded-full bg-emerald-600 ring-4 ring-emerald-100"
              aria-hidden="true"
            />
            Healthy
          </span>
        </header>

        <p className="my-5 max-w-xl leading-6 text-stone-500">
          The project is initialized and ready for the adaptive application
          layers.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {services.map((service) => (
            <StatusCard key={service.label} {...service} />
          ))}
        </div>

        <footer className="mt-4 flex flex-col gap-2 border-t border-stone-200 pt-4 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <span>Environment: local demo</span>
          <span>Build: development</span>
        </footer>
      </section>
    </ApplicationShell>
  );
}
