import type { ChatMessage } from "@/types";

const seedMessages: ChatMessage[] = [
  {
    id: "seed-1",
    role: "assistant",
    content:
      "Сегодня весь день шел дождь. Ты успел заметить что-нибудь хорошее?",
    createdAt: "2026-12-07T18:35:00.000Z",
    status: "sent",
  },
  {
    id: "seed-2",
    role: "user",
    content: "Только то, что вечером стало тихо.",
    createdAt: "2026-12-07T18:36:00.000Z",
    status: "sent",
  },
  {
    id: "seed-3",
    role: "assistant",
    content:
      "Тишина тоже может быть полноценным ответом. Хочешь поговорить о сегодняшнем дне?",
    createdAt: "2026-12-07T18:37:00.000Z",
    status: "sent",
  },
];

export function ChatLayout() {
  return (
    <section className="flex min-h-dvh flex-col bg-[#fafaf7] lg:min-h-[720px]">
      <header className="flex h-16 items-center justify-between border-b border-line bg-white/90 px-4 sm:px-5">
        <div>
          <h1 className="text-sm font-bold text-ink">Ира</h1>
          <p className="mt-1 text-xs text-sage-dark">Спокойна · любопытна</p>
        </div>
        <button
          type="button"
          className="grid size-9 place-items-center rounded-full border border-line bg-white text-stone-500"
          aria-label="Открыть настройки чата"
        >
          •••
        </button>
      </header>

      <div className="flex flex-1 flex-col justify-end gap-3 overflow-y-auto px-4 py-5 sm:px-7">
        <div className="text-center text-[10px] uppercase text-stone-400">
          Сегодня
        </div>
        {seedMessages.map((message) => (
          <article
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <p
              className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[72%] ${
                message.role === "user"
                  ? "rounded-br-sm bg-sage/35 text-ink"
                  : "rounded-bl-sm border border-line bg-white text-ink"
              }`}
            >
              {message.content}
            </p>
          </article>
        ))}
      </div>

      <form className="mb-16 flex items-center gap-2 border-t border-line bg-white p-3 sm:mb-0 sm:px-5 sm:pb-5">
        <label className="sr-only" htmlFor="chat-message">
          Сообщение для Иры
        </label>
        <input
          id="chat-message"
          name="message"
          className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-[#fafaf7] px-4 text-sm text-ink outline-none focus:border-sage-dark"
          placeholder="Напишите Ире…"
          autoComplete="off"
        />
        <button
          type="submit"
          className="grid size-12 shrink-0 place-items-center rounded-xl bg-ink text-lg text-white"
          aria-label="Отправить сообщение"
        >
          ↑
        </button>
      </form>
    </section>
  );
}
