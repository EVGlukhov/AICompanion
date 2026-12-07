export type ProfileRow = {
  id: string;
  name: string;
  pronouns: string;
  biography: string;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type ChatRow = {
  id: string;
  profile_id: string;
  title: string;
  created_at: string;
  updated_at: string;
};

export type ChatMessageRow = {
  id: string;
  chat_id: string;
  role: "user" | "assistant";
  content: string;
  status: "sending" | "sent" | "error";
  created_at: string;
};

export type MemoryRow = {
  id: string;
  profile_id: string;
  kind: "preference" | "goal" | "fact" | "event";
  title: string;
  content: string;
  importance: number;
  created_at: string;
  updated_at: string;
};

export type MoodRow = {
  id: string;
  profile_id: string;
  mood: string;
  mood_level: number;
  activity: string;
  updated_at: string;
};

export type LifeEventRow = {
  id: string;
  profile_id: string;
  title: string;
  description: string;
  type: "memory" | "conversation" | "mood" | "goal" | "milestone" | "story";
  occurred_at: string;
};

export type AdaptationRow = {
  profile_id: string;
  response_warmth: number;
  memory_influence: number;
  news_interest: number;
  updated_at: string;
};
