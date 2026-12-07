"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import clsx from "clsx";
import type { ChatMessage, ChatSession, CharacterState } from "@/types";
import { createConfiguredRepository } from "@/lib/persistence/configured-repository";
import { createMessageId } from "@/lib/chat/message-id";
import { ensureDailyCharacterStory } from "@/lib/character/daily-story";
import { addLifeEvent } from "@/lib/character/life-events";
import { updateMoodFromConversation } from "@/lib/character/mood";
import { notifyCharacterStateUpdated } from "@/lib/character/mood-state-events";
import { seedCharacter } from "@/lib/character/seed-character";
import {
  seedAdaptationWeights,
  type AdaptationWeights,
} from "@/lib/adaptation/action-adaptation";

const seedMessages: ChatMessage[] = [
  {
    id: "seed-1",
    role: "assistant",
    content: "Привет, как дела ?",
    createdAt: "2026-12-07T18:35:00.000Z",
    status: "sent",
  },
];

export function ChatLayout() {
  const [messages, setMessages] = useState<ChatMessage[]>(seedMessages);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [persistenceError, setPersistenceError] = useState(false);
  const [adaptationError, setAdaptationError] = useState(false);
  const [moodError, setMoodError] = useState(false);
  const [dailyStoryError, setDailyStoryError] = useState(false);
  const messagesRef = useRef(messages);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const repository = useRef(createConfiguredRepository());
  const moodQueue = useRef(Promise.resolve());
  const dailyStoryReady = useRef(Promise.resolve());

  function updateMessages(
    updater: (current: ChatMessage[]) => ChatMessage[],
  ): ChatMessage[] {
    const nextMessages = updater(messagesRef.current);
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
    return nextMessages;
  }

  useEffect(() => {
    let active = true;
    dailyStoryReady.current = ensureDailyCharacterStory(
      repository.current,
      "ira",
    )
      .then(() => {
        if (active) setDailyStoryError(false);
      })
      .catch((error: unknown) => {
        console.error("Unable to persist the daily character story", error);
        if (active) setDailyStoryError(true);
      });
    void repository.current
      .loadChat("main")
      .then((session) => {
        if (active && session) {
          messagesRef.current = session.messages;
          setMessages(session.messages);
        }
      })
      .catch(() => {
        if (active) setPersistenceError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  async function persist(nextMessages: ChatMessage[]): Promise<boolean> {
    const session: ChatSession = {
      id: "main",
      characterId: "ira",
      messages: nextMessages,
      updatedAt: new Date().toISOString(),
    };
    try {
      await repository.current.saveChat(session);
      return true;
    } catch {
      setPersistenceError(true);
      return false;
    }
  }

  function recordConversationMood(
    message: string,
    messageId: string,
  ): Promise<CharacterState> {
    const operation = moodQueue.current.then(async () => {
      await dailyStoryReady.current;
      let character;
      try {
        character =
          (await repository.current.loadCharacter("ira")) ??
          structuredClone(seedCharacter);
      } catch (error) {
        console.error("Unable to load the character mood", error);
        setMoodError(true);
        return seedCharacter.state;
      }

      const eventId = `conversation-mood-${messageId}`;
      if (character.lifeEvents.some((event) => event.id === eventId)) {
        return character.state;
      }

      const update = updateMoodFromConversation(
        character.state,
        message,
        messageId,
      );
      if (!update) {
        setMoodError(false);
        return character.state;
      }

      const updatedCharacter = {
        ...character,
        state: update.state,
        lifeEvents: addLifeEvent(character.lifeEvents, update.event),
      };
      try {
        await repository.current.saveCharacter(updatedCharacter);
        setMoodError(false);
        notifyCharacterStateUpdated(update.state);
      } catch (error) {
        console.error("Unable to save the updated character mood", error);
        setMoodError(true);
      }
      return update.state;
    });

    moodQueue.current = operation.then(
      () => undefined,
      () => undefined,
    );
    return operation;
  }

  async function fetchReply(
    message: string,
    history: ChatMessage[],
    moodState?: CharacterState,
  ): Promise<{ content: string }> {
    let adaptationWeights: AdaptationWeights;
    try {
      adaptationWeights = await repository.current.loadAdaptationWeights("ira");
      setAdaptationError(false);
    } catch (error) {
      console.error("Unable to load adaptation settings for chat", error);
      setAdaptationError(true);
      adaptationWeights = seedAdaptationWeights;
    }

    let responseMoodState = moodState;
    if (!responseMoodState) {
      try {
        const character = await repository.current.loadCharacter("ira");
        responseMoodState = character?.state ?? seedCharacter.state;
        setMoodError(false);
      } catch (error) {
        console.error("Unable to load character mood for chat", error);
        setMoodError(true);
        responseMoodState = seedCharacter.state;
      }
    }

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        history,
        adaptationWeights,
        moodState: responseMoodState,
      }),
    });
    if (!response.ok) throw new Error("Chat API request failed");
    return (await response.json()) as { content: string };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;

    const message: ChatMessage = {
      id: createMessageId(),
      role: "user",
      content,
      createdAt: new Date().toISOString(),
      status: "sending",
    };

    const optimisticMessages = updateMessages((current) => [
      ...current,
      message,
    ]);
    void persist(optimisticMessages).then((saved) => {
      if (!saved) {
        updateMessages((current) =>
          current.map((item) =>
            item.id === message.id
              ? { ...item, status: "error" as const }
              : item,
          ),
        );
        setIsTyping(false);
      }
    });
    setDraft("");
    setIsTyping(true);

    void recordConversationMood(content, message.id)
      .then((moodState) => fetchReply(content, optimisticMessages, moodState))
      .then((replyPayload) => {
        const sentMessages = messagesRef.current.map((item) =>
          item.id === message.id ? { ...item, status: "sent" as const } : item,
        );
        const reply: ChatMessage = {
          id: createMessageId(),
          role: "assistant",
          content: replyPayload.content,
          createdAt: new Date().toISOString(),
          status: "sent",
        };
        const nextMessages = [...sentMessages, reply];
        updateMessages(() => nextMessages);
        void persist(nextMessages);
      })
      .catch(() => {
        updateMessages((current) =>
          current.map((item) =>
            item.id === message.id
              ? { ...item, status: "error" as const }
              : item,
          ),
        );
      })
      .finally(() => setIsTyping(false));
  }

  function retryMessage(message: ChatMessage) {
    const optimisticMessages = updateMessages((current) =>
      current.map((item) =>
        item.id === message.id ? { ...item, status: "sending" as const } : item,
      ),
    );
    setIsTyping(true);

    void persist(optimisticMessages).then((saved) => {
      if (!saved) {
        updateMessages((current) =>
          current.map((item) =>
            item.id === message.id
              ? { ...item, status: "error" as const }
              : item,
          ),
        );
        setIsTyping(false);
        return;
      }

      void fetchReply(message.content, optimisticMessages)
        .then((replyPayload) => {
          const sentMessages = messagesRef.current.map((item) =>
            item.id === message.id
              ? { ...item, status: "sent" as const }
              : item,
          );
          const reply: ChatMessage = {
            id: createMessageId(),
            role: "assistant",
            content: replyPayload.content,
            createdAt: new Date().toISOString(),
            status: "sent",
          };
          const nextMessages = [...sentMessages, reply];
          updateMessages(() => nextMessages);
          void persist(nextMessages);
        })
        .catch(() => {
          updateMessages((current) =>
            current.map((item) =>
              item.id === message.id
                ? { ...item, status: "error" as const }
                : item,
            ),
          );
        })
        .finally(() => setIsTyping(false));
    });
  }

  return (
    <section className="flex h-dvh flex-col bg-chat lg:h-full">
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

      {persistenceError ? (
        <p
          role="alert"
          className="border-b border-red-200 bg-red-50 px-4 py-2 text-center text-xs leading-5 text-red-800 sm:px-5"
        >
          Не удалось сохранить переписку в Supabase. Проверьте анонимный вход и
          применённые миграции.
        </p>
      ) : null}
      {adaptationError ? (
        <p
          role="alert"
          className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs leading-5 text-amber-900 sm:px-5"
        >
          Не удалось загрузить настройки адаптации. Для ответа использованы
          стандартные параметры.
        </p>
      ) : null}
      {moodError ? (
        <p
          role="alert"
          className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs leading-5 text-amber-900 sm:px-5"
        >
          Не удалось загрузить или сохранить настроение Иры. Ответ будет дан с
          последним доступным состоянием.
        </p>
      ) : null}
      {dailyStoryError ? (
        <p
          role="alert"
          className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs leading-5 text-amber-900 sm:px-5"
        >
          Не удалось сохранить сегодняшнюю историю Иры. Проверьте подключение и
          миграцию истории персонажа.
        </p>
      ) : null}

      <div className="flex flex-1 flex-col justify-end gap-3 overflow-y-auto px-4 py-5 sm:px-7">
        <div className="text-center text-[10px] uppercase text-stone-400">
          Сегодня
        </div>
        {messages.map((message) => (
          <article
            key={message.id}
            className={clsx("flex", {
              "justify-end": message.role === "user",
              "justify-start": message.role === "assistant",
            })}
          >
            <div
              className={clsx(
                "max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[72%]",
                {
                  "rounded-br-sm bg-sage/35 text-ink": message.role === "user",
                  "rounded-bl-sm border border-line bg-white text-ink":
                    message.role === "assistant",
                },
              )}
            >
              <p>{message.content}</p>
              {message.role === "user" && message.status === "sending" ? (
                <p className="mt-1 text-[10px] text-stone-500">Отправляется…</p>
              ) : null}
              {message.role === "user" && message.status === "error" ? (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[10px] text-red-600">
                    Не отправлено
                  </span>
                  <button
                    type="button"
                    onClick={() => retryMessage(message)}
                    className="text-[10px] font-bold text-ink underline"
                  >
                    Повторить
                  </button>
                </div>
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
        className="mb-16 flex items-center gap-2 border-t border-line bg-white p-3 sm:px-5 sm:pb-5 lg:mb-0"
      >
        <label className="sr-only" htmlFor="chat-message">
          Сообщение для Иры
        </label>
        <input
          id="chat-message"
          name="message"
          className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-input px-4 text-sm text-ink outline-none focus:border-sage-dark"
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
