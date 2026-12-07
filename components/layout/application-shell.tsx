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
    <main className="h-dvh overflow-hidden bg-app">
      <section className="grid h-dvh w-full overflow-hidden bg-paper lg:grid-cols-[248px_minmax(0,1fr)_278px]">
        <aside className="hidden h-dvh overflow-y-auto border-r border-line bg-white lg:flex lg:flex-col">
          {sidebar}
        </aside>

        <div className="min-w-0 overflow-y-auto bg-chat">{children}</div>

        {rightRail ? (
          <aside className="hidden h-dvh overflow-y-auto border-l border-line bg-white lg:block">
            {rightRail}
          </aside>
        ) : null}
      </section>
      {mobileNavigation}
    </main>
  );
}
