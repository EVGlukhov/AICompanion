export type ChatRole = "user" | "assistant";

export type ChatMessageStatus = "sending" | "sent" | "error";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  status: ChatMessageStatus;
};

export type ChatSession = {
  id: string;
  characterId: string;
  messages: ChatMessage[];
  updatedAt: string;
};

export type ChatRepository = {
  load: (sessionId: string) => Promise<ChatSession | null>;
  save: (session: ChatSession) => Promise<ChatSession>;
  clear: (sessionId: string) => Promise<void>;
};
