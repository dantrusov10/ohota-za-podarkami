-- Охота за подарками — минимальная схема синхронизации
-- Создай проект в Supabase и выполни этот SQL в SQL Editor.

create table if not exists public.game_state (
  id int primary key default 1 check (id = 1),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.game_state enable row level security;

-- Для семейной игры MVP: анонимный клиент может читать/писать единственную строку.
-- Это не банковский уровень секретности; PIN в payload хеширован, имена в закрытых
-- клетках всё же лежат в JSON. Для усиления позже вынесем секреты в RPC.

create policy "Allow anon read game_state"
  on public.game_state for select
  to anon
  using (true);

create policy "Allow anon upsert game_state"
  on public.game_state for insert
  to anon
  with check (true);

create policy "Allow anon update game_state"
  on public.game_state for update
  to anon
  using (true)
  with check (true);

-- Опционально: realtime
-- alter publication supabase_realtime add table public.game_state;
