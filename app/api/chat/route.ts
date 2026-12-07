import { NextResponse } from "next/server";
import type { ChatMessage } from "@/types";
import { respondWithAI } from "@/lib/ai/ai-layer";
import { seedCharacter } from "@/lib/character/seed-character";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: unknown;
      history?: unknown;
    };

    if (typeof body.message !== "string" || !body.message.trim()) {
      return NextResponse.json(
        { error: "Сообщение не может быть пустым" },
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
    });

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "Не удалось обработать сообщение" },
      { status: 500 },
    );
  }
}
