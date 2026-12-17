-- Run this script in Supabase SQL Editor.
create table if not exists public.books (
  id text primary key, title text not null, author text not null,
  copies integer not null check (copies > 0), created_at timestamptz default now()
);
create table if not exists public.members (
  id text primary key, name text not null, email text, created_at timestamptz default now()
);
create table if not exists public.loans (
  id text primary key, book_id text not null references public.books(id),
  member_id text not null references public.members(id),
  borrowed_at date not null, due_date date not null, returned_at date
);
create table if not exists public.waiting_list (
  id text primary key, book_id text not null references public.books(id),
  member_id text not null references public.members(id),
  requested_at timestamptz not null default now(), fulfilled_at timestamptz
);
alter table public.books enable row level security;
alter table public.members enable row level security;
alter table public.loans enable row level security;
alter table public.waiting_list enable row level security;
-- Demo/exam policy: public anon access. For a real library, add authentication and tighter policies.
create policy "Public read books" on public.books for select to anon using (true);
create policy "Public insert books" on public.books for insert to anon with check (true);
create policy "Public update books" on public.books for update to anon using (true) with check (true);
create policy "Public read members" on public.members for select to anon using (true);
create policy "Public insert members" on public.members for insert to anon with check (true);
create policy "Public read loans" on public.loans for select to anon using (true);
create policy "Public insert loans" on public.loans for insert to anon with check (true);
create policy "Public update loans" on public.loans for update to anon using (true) with check (true);
create policy "Public read waiting" on public.waiting_list for select to anon using (true);
create policy "Public insert waiting" on public.waiting_list for insert to anon with check (true);
create policy "Public update waiting" on public.waiting_list for update to anon using (true) with check (true);
