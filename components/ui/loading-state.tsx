export function LoadingState({ label = "Загрузка" }: { label?: string }) {
  return (
    <div
      className="grid min-h-64 place-items-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 text-sm text-stone-500">
        <span className="size-4 animate-spin rounded-full border-2 border-stone-300 border-t-sage-dark" />
        {label}
      </div>
    </div>
  );
}
