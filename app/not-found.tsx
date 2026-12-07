import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#ebece6] p-6">
      <div className="rounded-shell border border-line bg-paper p-8 text-center shadow-shell">
        <p className="text-xs font-bold uppercase text-stone-500">404</p>
        <h1 className="mt-2 font-serif text-3xl text-ink">
          Страница не найдена
        </h1>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-lg bg-ink px-4 py-2 text-sm font-bold text-white"
        >
          На главную
        </Link>
      </div>
    </main>
  );
}
