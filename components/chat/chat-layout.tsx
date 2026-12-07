"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { ChatMessage, ChatSession } from "@/types";
import { createBrowserLocalChatRepository } from "@/lib/persistence/local-chat";
import { createDemoReply } from "@/lib/ai/demo-responder";
import { seedCharacter } from "@/lib/character/seed-character";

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
  const [messages, setMessages] = useState<ChatMessage[]>(seedMessages);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const repository = useRef(createBrowserLocalChatRepository());

  useEffect(() => {
    void repository.current.load("main").then((session) => {
      if (session) setMessages(session.messages);
    });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function persist(nextMessages: ChatMessage[]) {
    const session: ChatSession = {
      id: "main",
      characterId: "ira",
      messages: nextMessages,
      updatedAt: new Date().toISOString(),
    };
    void repository.current.save(session);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;

    const message: ChatMessage = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `message-${Date.now()}`,
      role: "user",
      content,
      createdAt: new Date().toISOString(),
      status: "sending",
    };

    const optimisticMessages = [...messages, message];
    setMessages(optimisticMessages);
    persist(optimisticMessages);
    setDraft("");
    setIsTyping(true);

    window.setTimeout(() => {
      setMessages((current) => {
        const sentMessages = current.map((item) =>
          item.id === message.id ? { ...item, status: "sent" as const } : item,
        );
        const reply: ChatMessage = {
          id:
            typeof crypto !== "undefined" && "randomUUID" in crypto
              ? crypto.randomUUID()
              : `reply-${Date.now()}`,
          role: "assistant",
          content: createDemoReply(content, seedCharacter),
          createdAt: new Date().toISOString(),
          status: "sent",
        };
        const nextMessages = [...sentMessages, reply];
        persist(nextMessages);
        return nextMessages;
      });
      setIsTyping(false);
    }, 700);
  }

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
        {messages.map((message) => (
          <article
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[72%] ${
                message.role === "user"
                  ? "rounded-br-sm bg-sage/35 text-ink"
                  : "rounded-bl-sm border border-line bg-white text-ink"
              }`}
            >
              <p>{message.content}</p>
              {message.role === "user" && message.status === "sending" ? (
                <p className="mt-1 text-[10px] text-stone-500">Отправляется…</p>
              ) : null}
            </div>
          </article>
        ))}
        {isTyping ? (
          <article className="flex justify-start" aria-label="Ира печатает">
            <div className="flex gap-1 rounded-2xl rounded-bl-sm border border-line bg-white px-4 py-3">
              <span className="size-1.5 animate-pulse rounded-full bg-sage-dark" />
              <span className="size-1.5 animate-pulse rounded-full bg-sage-dark [animation-delay:150ms]" />
              <span className="size-1.5 animate-pulse rounded-full bg-sage-dark [animation-delay:300ms]" />
            </div>
          </article>
        ) : null}
        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="mb-16 flex items-center gap-2 border-t border-line bg-white p-3 sm:mb-0 sm:px-5 sm:pb-5"
      >
        <label className="sr-only" htmlFor="chat-message">
          Сообщение для Иры
        </label>
        <input
          id="chat-message"
          name="message"
          className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-[#fafaf7] px-4 text-sm text-ink outline-none focus:border-sage-dark"
          placeholder="Напишите Ире…"
          autoComplete="off"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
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
