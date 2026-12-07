import "server-only";

export type GigaChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export class GigaChatError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "GigaChatError";
  }
}

function requireEnvironment(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new GigaChatError(`Не настроена переменная ${name}`);
  return value;
}

async function createAccessToken(signal: AbortSignal): Promise<string> {
  const clientId = requireEnvironment("GIGACHAT_CLIENT_ID");
  const clientSecret = requireEnvironment("GIGACHAT_CLIENT_SECRET");
  const authUrl = requireEnvironment("GIGACHAT_AUTH_URL");
  const scope = process.env.GIGACHAT_SCOPE?.trim() || "GIGACHAT_API_PERS";

  const response = await fetch(authUrl, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
      RqUID: crypto.randomUUID(),
    },
    body: new URLSearchParams({ scope }),
    signal,
  });

  if (!response.ok) {
    throw new GigaChatError(`GigaChat authorization failed`, response.status);
  }

  const payload = (await response.json()) as { access_token?: string };
  if (!payload.access_token) {
    throw new GigaChatError("GigaChat did not return an access token");
  }

  return payload.access_token;
}

export async function sendGigaChatMessages(
  messages: GigaChatMessage[],
): Promise<string> {
  const timeout = Number(process.env.GIGACHAT_TIMEOUT_MS || 30000);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const accessToken = await createAccessToken(controller.signal);
    const apiUrl = requireEnvironment("GIGACHAT_API_URL");
    const model = process.env.GIGACHAT_MODEL?.trim() || "GigaChat";

    const response = await fetch(`${apiUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ model, messages, temperature: 0.7 }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new GigaChatError("GigaChat completion failed", response.status);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content)
      throw new GigaChatError("GigaChat returned an empty response");

    return content;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new GigaChatError("GigaChat request timed out", 408);
    }
    if (error instanceof GigaChatError) throw error;
    throw new GigaChatError("GigaChat network request failed");
  } finally {
    clearTimeout(timeoutId);
  }
}
