alter table public.life_events
  drop constraint if exists life_events_type_check;

alter table public.life_events
  add constraint life_events_type_check
  check (type in ('memory', 'conversation', 'mood', 'goal', 'milestone', 'story'));
