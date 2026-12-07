import "server-only";

import type { ChatMessage, CharacterModel, CharacterState } from "@/types";
import { createDemoReply } from "./demo-responder";
import { YandexGPTError, sendYandexGPTMessages } from "./yandexgpt";
import { buildCharacterSystemPrompt } from "./system-prompt";
import {
  seedAdaptationWeights,
  type AdaptationWeights,
} from "@/lib/adaptation/action-adaptation";

export type AIProvider = "demo" | "yandexgpt";

export type AIResponse = {
  content: string;
  provider: AIProvider;
  fallback: boolean;
  errorStatus?: number;
};

export type AIRequest = {
  message: string;
  character: CharacterModel;
  history?: ChatMessage[];
  adaptationWeights?: AdaptationWeights;
  moodState?: CharacterState;
};

export async function respondWithAI(request: AIRequest): Promise<AIResponse> {
  const provider =
    process.env.AI_PROVIDER?.trim().toLowerCase() === "yandexgpt"
      ? "yandexgpt"
      : "demo";
  const adaptationWeights = request.adaptationWeights ?? seedAdaptationWeights;

  if (provider === "demo") {
    return {
      content: createDemoReply(
        request.message,
        request.character,
        adaptationWeights,
        request.moodState,
      ),
      provider: "demo",
      fallback: true,
    };
  }

  try {
    const history = request.history ?? [];
    const lastHistoryMessage = history[history.length - 1];
    const priorHistory =
      lastHistoryMessage?.role === "user" &&
      lastHistoryMessage.content === request.message
        ? history.slice(0, -1)
        : history;
    const recentHistory = priorHistory.slice(-8).map((message) => ({
      role: message.role,
      content: message.content,
    }));

    const content = await sendYandexGPTMessages([
      {
        role: "system",
        content: buildCharacterSystemPrompt(
          request.character,
          priorHistory,
          adaptationWeights,
          request.moodState,
        ),
      },
      ...recentHistory,
      { role: "user", content: request.message },
    ]);

    return { content, provider: "yandexgpt", fallback: false };
  } catch (error) {
    const fallback = createDemoReply(
      request.message,
      request.character,
      adaptationWeights,
      request.moodState,
    );
    if (error instanceof YandexGPTError) {
      return {
        content: fallback,
        provider: "demo",
        fallback: true,
        errorStatus: error.status,
      };
    }

    return { content: fallback, provider: "demo", fallback: true };
  }
}
