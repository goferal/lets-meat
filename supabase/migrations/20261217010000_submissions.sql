begin;
create table public.submissions (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 kind text not null check(kind in ('story','raffle')),
 town text not null check(length(trim(town)) between 2 and 100),
 details text not null check(length(trim(details)) between 10 and 3000),
 email text check(length(email) <= 254),
 reviewed boolean not null default false
);
alter table public.submissions enable row level security;
revoke all on public.submissions from public, anon, authenticated;
grant insert (kind,town,details,email) on public.submissions to anon;
create policy "Accept tips without public reads" on public.submissions
 for insert to anon with check (reviewed = false);
commit;
