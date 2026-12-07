import { NextResponse } from "next/server";
import type { ChatMessage } from "@/types";
import { respondWithAI } from "@/lib/ai/ai-layer";
import { seedCharacter } from "@/lib/character/seed-character";
import { isCharacterState } from "@/lib/character/mood";
import {
  isAdaptationWeights,
  resetAdaptationWeights,
} from "@/lib/adaptation/action-adaptation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: unknown;
      history?: unknown;
      adaptationWeights?: unknown;
      moodState?: unknown;
    };

    if (typeof body.message !== "string" || !body.message.trim()) {
      return NextResponse.json(
        { error: "Сообщение не может быть пустым" },
        { status: 400 },
      );
    }

    if (
      body.adaptationWeights !== undefined &&
      !isAdaptationWeights(body.adaptationWeights)
    ) {
      return NextResponse.json(
        { error: "Некорректные настройки адаптации" },
        { status: 400 },
      );
    }

    if (body.moodState !== undefined && !isCharacterState(body.moodState)) {
      return NextResponse.json(
        { error: "Некорректное состояние настроения" },
        { status: 400 },
      );
    }

    const history = Array.isArray(body.history)
      ? (body.history as ChatMessage[])
      : [];

    const response = await respondWithAI({
      message: body.message,
      character: seedCharacter,
      history,
      adaptationWeights: isAdaptationWeights(body.adaptationWeights)
        ? body.adaptationWeights
        : resetAdaptationWeights(),
      moodState: isCharacterState(body.moodState) ? body.moodState : undefined,
    });

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "Не удалось обработать сообщение" },
      { status: 500 },
    );
  }
}
