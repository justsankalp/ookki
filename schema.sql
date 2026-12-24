-- Run once in an empty Supabase project. Each private change has a new ID.
create table public.ookki_log (
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 id uuid not null, payload jsonb not null,
 primary key(owner_id,id),
 check(jsonb_typeof(payload)='object' and octet_length(payload::text)<12582912)
);
alter table public.ookki_log enable row level security;
revoke all on public.ookki_log from anon,authenticated;
grant select,insert on public.ookki_log to authenticated;
create policy own_read on public.ookki_log for select to authenticated using((select auth.uid())=owner_id);
create policy own_write on public.ookki_log for insert to authenticated with check((select auth.uid())=owner_id);

-- Only text deliberately copied to this table is shared with other signed-in readers.
create table public.ookki_circle(
 id uuid primary key default gen_random_uuid(), owner_id uuid default auth.uid() not null references auth.users(id) on delete cascade,
 body text not null check(char_length(trim(body)) between 1 and 4000), created_at timestamptz default now()
);
alter table public.ookki_circle enable row level security;
revoke all on public.ookki_circle from anon,authenticated;
grant select,delete on public.ookki_circle to authenticated;
grant insert(body) on public.ookki_circle to authenticated;
create policy circle_read on public.ookki_circle for select to authenticated using(true);
create policy circle_write on public.ookki_circle for insert to authenticated with check((select auth.uid())=owner_id);
create policy circle_withdraw on public.ookki_circle for delete to authenticated using((select auth.uid())=owner_id);

create index ookki_circle_owner on public.ookki_circle(owner_id);
create index ookki_circle_recent on public.ookki_circle(created_at desc);
