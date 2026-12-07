import clsx from "clsx";

type StatusCardProps = {
  label: string;
  value: string;
  detail: string;
  tone?: "ready" | "demo";
};

export function StatusCard({
  label,
  value,
  detail,
  tone = "demo",
}: StatusCardProps) {
  const dotColor = tone === "ready" ? "bg-emerald-600" : "bg-amber-600";
  const dotRing = tone === "ready" ? "ring-emerald-100" : "ring-amber-100";

  return (
    <article className="min-h-36 rounded-xl border border-stone-200 bg-white p-4">
      <div className="flex items-center justify-between text-xs font-bold uppercase text-stone-500">
        <span>{label}</span>
        <span
          className={clsx("size-2 rounded-full ring-4", dotRing, dotColor)}
          aria-hidden="true"
        />
      </div>
      <strong className="mt-6 block text-xl text-stone-900">{value}</strong>
      <p className="mt-2 text-sm leading-5 text-stone-500">{detail}</p>
    </article>
  );
}
