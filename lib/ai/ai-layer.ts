import "server-only";

import type { ChatMessage, CharacterModel } from "@/types";
import { createDemoReply } from "./demo-responder";
import { GigaChatError, sendGigaChatMessages } from "./gigachat";

export type AIProvider = "demo" | "gigachat";

export type AIResponse = {
  content: string;
  provider: AIProvider;
  fallback: boolean;
};

export type AIRequest = {
  message: string;
  character: CharacterModel;
  history?: ChatMessage[];
};

export async function respondWithAI(request: AIRequest): Promise<AIResponse> {
  const provider =
    process.env.AI_PROVIDER?.trim().toLowerCase() === "gigachat"
      ? "gigachat"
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

    const content = await sendGigaChatMessages([
      {
        role: "system",
        content: `You are ${request.character.profile.name}, a warm Russian-language companion. Use the user's saved memories and remain concise.`,
      },
      ...recentHistory,
      { role: "user", content: request.message },
    ]);

    return { content, provider: "gigachat", fallback: false };
  } catch (error) {
    const fallback = createDemoReply(request.message, request.character);
    if (error instanceof GigaChatError) {
      return { content: fallback, provider: "demo", fallback: true };
    }

    return { content: fallback, provider: "demo", fallback: true };
  }
}
