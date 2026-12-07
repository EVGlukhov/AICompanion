type EmptyStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="grid min-h-64 place-items-center rounded-panel border border-dashed border-line bg-white p-8 text-center">
      <div className="max-w-sm">
        <h2 className="font-serif text-xl font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-stone-500">{description}</p>
        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="mt-4 rounded-lg bg-ink px-4 py-2 text-sm font-bold text-white"
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
