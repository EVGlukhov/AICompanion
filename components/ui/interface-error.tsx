type InterfaceErrorProps = {
  title?: string;
  description?: string;
  onRetry?: () => void;
};

export function InterfaceError({
  title = "Что-то пошло не так",
  description = "Интерфейс не смог выполнить действие.",
  onRetry,
}: InterfaceErrorProps) {
  return (
    <div
      className="grid min-h-64 place-items-center rounded-panel border border-red-200 bg-red-50 p-8 text-center"
      role="alert"
    >
      <div className="max-w-sm">
        <h2 className="font-serif text-xl font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-red-700">{description}</p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-bold text-ink"
          >
            Повторить
          </button>
        ) : null}
      </div>
    </div>
  );
}
