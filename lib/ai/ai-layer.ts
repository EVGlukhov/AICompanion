import "server-only";

import type { ChatMessage, CharacterModel } from "@/types";
import { createDemoReply } from "./demo-responder";
import { YandexGPTError, sendYandexGPTMessages } from "./yandexgpt";
import { buildCharacterSystemPrompt } from "./system-prompt";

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
};

export async function respondWithAI(request: AIRequest): Promise<AIResponse> {
  const provider =
    process.env.AI_PROVIDER?.trim().toLowerCase() === "yandexgpt"
      ? "yandexgpt"
      : "demo";

  if (provider === "demo") {
    return {
      content: createDemoReply(request.message, request.character),
      provider: "demo",
      fallback: true,
    };
  }

  try {
    const recentHistory = (request.history ?? []).slice(-8).map((message) => ({
      role: message.role,
      content: message.content,
    }));

    const content = await sendYandexGPTMessages([
      {
        role: "system",
        content: buildCharacterSystemPrompt(request.character, request.history),
      },
      ...recentHistory,
      { role: "user", content: request.message },
    ]);

    return { content, provider: "yandexgpt", fallback: false };
  } catch (error) {
    const fallback = createDemoReply(request.message, request.character);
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
