
-- 1. Create the posts table
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);


alter table public.posts enable row level security;

-- 3. Allow anyone to create a post.
create policy "Anyone can insert posts"
on public.posts
for insert
--anon key
to anon
with check (
  char_length(name) between 1 and 60
  and char_length(title) between 1 and 120
  and char_length(body) between 1 and 5000
);

-- 4. Allow anyone to read all posts.
create policy "Anyone can read posts"
on public.posts
--select
for select
to anon
using (true);


create index if not exists posts_created_at_idx
on public.posts (created_at desc);
