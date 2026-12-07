export type CharacterMood =
  "calm" | "content" | "curious" | "tired" | "focused" | "sad" | "energized";

export type CharacterProfile = {
  id: string;
  name: string;
  pronouns: string;
  biography: string;
  interests: string[];
  traits: CharacterTrait[];
  relationships: CharacterRelationship[];
};

export type CharacterTrait = {
  id: string;
  label: string;
  description: string;
  intensity: number;
};

export type CharacterRelationship = {
  id: string;
  name: string;
  relation: string;
  closeness: number;
};

export type CharacterMemory = {
  id: string;
  kind: "preference" | "goal" | "fact" | "event";
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  importance: number;
};

export type CharacterSettings = {
  language: "ru";
  responseTone: "warm" | "concise" | "playful";
  dailyCheckIn: boolean;
  memoryEnabled: boolean;
};

export type CharacterState = {
  mood: CharacterMood;
  moodLevel: number;
  activity: string;
  updatedAt: string;
};

export type CharacterLifeEvent = {
  id: string;
  title: string;
  description: string;
  type: "memory" | "conversation" | "mood" | "goal" | "milestone" | "story";
  occurredAt: string;
};

export type CharacterModel = {
  profile: CharacterProfile;
  settings: CharacterSettings;
  memories: CharacterMemory[];
  state: CharacterState;
  lifeEvents: CharacterLifeEvent[];
};
