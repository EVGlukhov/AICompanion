import { LoadingState } from "@/components/ui/loading-state";

export default function Loading() {
  return (
    <main className="min-h-dvh bg-[#ebece6] p-4">
      <LoadingState label="Загрузка живого собеседника" />
    </main>
  );
}
