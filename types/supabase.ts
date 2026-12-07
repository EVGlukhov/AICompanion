import type {
  CharacterMemory,
  CharacterMood,
  CharacterSettings,
} from "./character";

type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<Row, Insert> = {
  Row: Row;
  Insert: Insert;
  Update: Partial<Insert>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        {
          id: string;
          name: string;
          pronouns: string;
          biography: string;
          settings: Json;
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          name: string;
          pronouns: string;
          biography: string;
          settings: CharacterSettings | Json;
          created_at?: string;
          updated_at?: string;
        }
      >;
      chats: Table<
        {
          id: string;
          profile_id: string;
          title: string;
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          profile_id: string;
          title: string;
          created_at?: string;
          updated_at?: string;
        }
      >;
      chat_messages: Table<
        {
          id: string;
          chat_id: string;
          role: "user" | "assistant";
          content: string;
          status: "sending" | "sent" | "error";
          created_at: string;
        },
        {
          id: string;
          chat_id: string;
          role: "user" | "assistant";
          content: string;
          status: "sending" | "sent" | "error";
          created_at?: string;
        }
      >;
      memories: Table<
        {
          id: string;
          profile_id: string;
          kind: CharacterMemory["kind"];
          title: string;
          content: string;
          importance: number;
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          profile_id: string;
          kind: CharacterMemory["kind"];
          title: string;
          content: string;
          importance: number;
          created_at?: string;
          updated_at?: string;
        }
      >;
      moods: Table<
        {
          id: string;
          profile_id: string;
          mood: CharacterMood;
          mood_level: number;
          activity: string;
          updated_at: string;
        },
        {
          id?: string;
          profile_id: string;
          mood: CharacterMood;
          mood_level: number;
          activity: string;
          updated_at?: string;
        }
      >;
      life_events: Table<
        {
          id: string;
          profile_id: string;
          title: string;
          description: string;
          type:
            "memory" | "conversation" | "mood" | "goal" | "milestone" | "story";
          occurred_at: string;
        },
        {
          id: string;
          profile_id: string;
          title: string;
          description: string;
          type:
            "memory" | "conversation" | "mood" | "goal" | "milestone" | "story";
          occurred_at?: string;
        }
      >;
      adaptation_settings: Table<
        {
          profile_id: string;
          response_warmth: number;
          memory_influence: number;
          news_interest: number;
          updated_at: string;
        },
        {
          profile_id: string;
          response_warmth?: number;
          memory_influence?: number;
          news_interest?: number;
          updated_at?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
