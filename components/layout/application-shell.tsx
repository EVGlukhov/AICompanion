import type { ReactNode } from "react";

type ApplicationShellProps = {
  sidebar: ReactNode;
  children: ReactNode;
  rightRail?: ReactNode;
  mobileNavigation?: ReactNode;
};

export function ApplicationShell({
  sidebar,
  children,
  rightRail,
  mobileNavigation,
}: ApplicationShellProps) {
  return (
    <main className="min-h-dvh bg-[#ebece6] p-0 sm:p-4 lg:p-6">
      <section className="mx-auto grid min-h-dvh w-full max-w-[1180px] overflow-hidden bg-paper sm:min-h-[720px] sm:rounded-shell sm:border sm:border-ink/10 sm:shadow-shell lg:grid-cols-[268px_minmax(0,1fr)_278px]">
        <aside className="hidden border-r border-line bg-white lg:flex lg:flex-col">
          {sidebar}
        </aside>

        <div className="min-w-0 bg-[#fafaf7]">{children}</div>

        {rightRail ? (
          <aside className="hidden border-l border-line bg-white lg:block">
            {rightRail}
          </aside>
        ) : null}
      </section>
      {mobileNavigation}
    </main>
  );
}
