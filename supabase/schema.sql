-- Applied to the "CLC Verses" project. Run once in the Supabase SQL editor. One row of progress per signed-in user.
create table if not exists progress (
  user_id uuid primary key references auth.users on delete cascade,
  verses jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table progress enable row level security;
create policy "own row" on progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
