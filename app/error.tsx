"use client";

import { InterfaceError } from "@/components/ui/interface-error";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-app p-6">
      <InterfaceError
        title="Произошла ошибка"
        description="Не удалось загрузить интерфейс. Попробуйте обновить страницу."
        onRetry={reset}
      />
    </main>
  );
}
