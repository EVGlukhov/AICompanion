create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  pronouns text not null default 'она',
  biography text not null,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  status text not null default 'sent' check (status in ('sending', 'sent', 'error')),
  created_at timestamptz not null default now()
);

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('preference', 'goal', 'fact', 'event')),
  title text not null,
  content text not null,
  importance integer not null default 50 check (importance between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.moods (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  mood text not null,
  mood_level integer not null check (mood_level between 0 and 100),
  activity text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.life_events (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  type text not null check (type in ('memory', 'conversation', 'mood', 'goal', 'milestone')),
  occurred_at timestamptz not null default now()
);

create table if not exists public.adaptation_settings (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  response_warmth integer not null default 70 check (response_warmth between 0 and 100),
  memory_influence integer not null default 65 check (memory_influence between 0 and 100),
  news_interest integer not null default 50 check (news_interest between 0 and 100),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.chats enable row level security;
alter table public.chat_messages enable row level security;
alter table public.memories enable row level security;
alter table public.moods enable row level security;
alter table public.life_events enable row level security;
alter table public.adaptation_settings enable row level security;
