-- Not "site_content": another website that shares this Supabase project already has a table with that name.
-- Editable website content for /admin -> Events and Website: one JSON object per section.
-- A section without a row uses the built-in text in src/data/content.js. Photos go to the "trips" bucket under site/.
create table public.page_content (
  key text primary key check (key ~ '^[a-z_]{1,40}$'),
  value jsonb not null check (jsonb_typeof(value) = 'object' and octet_length(value::text) <= 200000),
  updated_at timestamptz not null default now()
);
alter table public.page_content enable row level security;

revoke all on public.page_content from anon, authenticated;
grant select on public.page_content to anon, authenticated;
grant insert, update, delete on public.page_content to authenticated; -- narrowed to admins by the policy below

create policy "public reads site content" on public.page_content for select to anon, authenticated using (true);
create policy "admins manage site content" on public.page_content for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
