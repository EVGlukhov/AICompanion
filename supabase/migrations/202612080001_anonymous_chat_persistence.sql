alter table public.chat_messages alter column id drop default;
alter table public.chat_messages
  alter column id type text using id::text;
alter table public.chat_messages
  alter column id set default gen_random_uuid()::text;

alter table public.memories alter column id drop default;
alter table public.memories
  alter column id type text using id::text;
alter table public.memories
  alter column id set default gen_random_uuid()::text;

alter table public.life_events alter column id drop default;
alter table public.life_events
  alter column id type text using id::text;
alter table public.life_events
  alter column id set default gen_random_uuid()::text;

drop policy if exists "profiles_own_access" on public.profiles;
create policy "profiles_own_access"
  on public.profiles
  for all
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "chats_own_access" on public.chats;
create policy "chats_own_access"
  on public.chats
  for all
  to authenticated
  using (
    id = (select auth.uid())
    and profile_id = (select auth.uid())
  )
  with check (
    id = (select auth.uid())
    and profile_id = (select auth.uid())
  );

drop policy if exists "chat_messages_own_access" on public.chat_messages;
create policy "chat_messages_own_access"
  on public.chat_messages
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.chats
      where chats.id = chat_messages.chat_id
        and chats.profile_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.chats
      where chats.id = chat_messages.chat_id
        and chats.profile_id = (select auth.uid())
    )
  );

drop policy if exists "memories_own_access" on public.memories;
create policy "memories_own_access"
  on public.memories
  for all
  to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));

drop policy if exists "moods_own_access" on public.moods;
create policy "moods_own_access"
  on public.moods
  for all
  to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));

drop policy if exists "life_events_own_access" on public.life_events;
create policy "life_events_own_access"
  on public.life_events
  for all
  to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));

drop policy if exists "adaptation_settings_own_access" on public.adaptation_settings;
create policy "adaptation_settings_own_access"
  on public.adaptation_settings
  for all
  to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));
