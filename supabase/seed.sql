insert into public.profiles (id, name, pronouns, biography, settings)
values (
  '00000000-0000-4000-8000-000000000001',
  'Ира',
  'она',
  'Ира — спокойный и любознательный собеседник. Она любит тихие прогулки, музыку и вопросы, которые помогают увидеть привычные вещи по-новому.',
  '{"language":"ru","responseTone":"warm","dailyCheckIn":true,"memoryEnabled":true}'::jsonb
) on conflict (id) do update set
  name = excluded.name,
  pronouns = excluded.pronouns,
  biography = excluded.biography,
  settings = excluded.settings,
  updated_at = now();

insert into public.memories (profile_id, kind, title, content, importance)
values (
  '00000000-0000-4000-8000-000000000001',
  'goal',
  'Практика итальянского',
  'Пользователь хочет заниматься итальянским по пять минут в день.',
  82
) on conflict do nothing;

insert into public.moods (profile_id, mood, mood_level, activity)
values (
  '00000000-0000-4000-8000-000000000001',
  'calm',
  68,
  'Спокойна и любопытна'
);

insert into public.adaptation_settings (
  profile_id,
  response_warmth,
  memory_influence,
  news_interest
)
values (
  '00000000-0000-4000-8000-000000000001',
  70,
  65,
  50
) on conflict (profile_id) do update set
  response_warmth = excluded.response_warmth,
  memory_influence = excluded.memory_influence,
  news_interest = excluded.news_interest,
  updated_at = now();
