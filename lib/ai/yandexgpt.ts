import "server-only";

export type YandexGPTMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export class YandexGPTError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "YandexGPTError";
  }
}

function requireEnvironment(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new YandexGPTError(`Не настроена переменная ${name}`);
  return value;
}

export async function sendYandexGPTMessages(
  messages: YandexGPTMessage[],
): Promise<string> {
  const timeout = Number(process.env.YANDEX_TIMEOUT_MS || 30000);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const apiKey = requireEnvironment("YANDEX_API_KEY");
    const folderId = requireEnvironment("YANDEX_FOLDER_ID");
    const apiUrl =
      process.env.YANDEX_API_URL?.trim() ||
      "https://ai.api.cloud.yandex.net/v1";
    const modelName = process.env.YANDEX_MODEL?.trim() || "aliceai-llm";

    const response = await fetch(`${apiUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        model: `gpt://${folderId}/${modelName}`,
        messages,
        temperature: 0.7,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new YandexGPTError("YandexGPT completion failed", response.status);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new YandexGPTError("YandexGPT returned an empty response");
    }

    return content;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new YandexGPTError("YandexGPT request timed out", 408);
    }
    if (error instanceof YandexGPTError) throw error;
    throw new YandexGPTError("YandexGPT network request failed");
  } finally {
    clearTimeout(timeoutId);
  }
}
