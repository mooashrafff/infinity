-- The team in /admin: one main admin (owner) who invites others by email as "can edit" or "can view".
-- Run once in the SQL Editor (running it again changes nothing), then deploy the Edge Function supabase/functions/admin-team (name admin-team).
alter table public.admins add column if not exists email text;
alter table public.admins add column if not exists role text not null default 'editor' check (role in ('owner', 'editor', 'viewer'));
update public.admins a set email = u.email from auth.users u where u.id = a.user_id and a.email is null;
-- the first admin is the main one
update public.admins set role = 'owner'
where user_id = (select user_id from public.admins order by created_at, user_id limit 1)
  and not exists (select 1 from public.admins where role = 'owner');

-- is_admin() = the main admin only. Another website in this project uses it for its own table (site_content), which people invited here
-- must not be able to change. This site asks is_editor() to change things and is_team() to look
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()) and role = 'owner')
$$;
create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()) and role in ('owner', 'editor'))
$$;
create or replace function public.is_team() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;
revoke all on function public.is_team, public.is_editor from public, anon;
grant execute on function public.is_team, public.is_editor to authenticated;

-- who can change things: the main admin and editors. A viewer is refused everywhere
alter policy "admins manage trips" on public.trips using ((select public.is_editor())) with check ((select public.is_editor()));
alter policy "admins manage trip options" on public.trip_options using ((select public.is_editor())) with check ((select public.is_editor()));
alter policy "admins manage departures" on public.departures using ((select public.is_editor())) with check ((select public.is_editor()));
alter policy "admins manage packages" on public.packages using ((select public.is_editor())) with check ((select public.is_editor()));
alter policy "admins manage reservations" on public.reservations using ((select public.is_editor())) with check ((select public.is_editor()));
alter policy "admins manage site content" on public.page_content using ((select public.is_editor())) with check ((select public.is_editor()));
alter policy "admins read trip photos" on storage.objects using (bucket_id = 'trips' and (select public.is_editor()));
alter policy "admins upload trip photos" on storage.objects with check (bucket_id = 'trips' and (select public.is_editor()));
alter policy "admins update trip photos" on storage.objects using (bucket_id = 'trips' and (select public.is_editor()));
alter policy "admins delete trip photos" on storage.objects using (bucket_id = 'trips' and (select public.is_editor()));

-- everyone on the team sees the same things
drop policy if exists "team reads trips" on public.trips;
create policy "team reads trips" on public.trips for select to authenticated using ((select public.is_team()));
drop policy if exists "team reads trip options" on public.trip_options;
create policy "team reads trip options" on public.trip_options for select to authenticated using ((select public.is_team()));
drop policy if exists "team reads departures" on public.departures;
create policy "team reads departures" on public.departures for select to authenticated using ((select public.is_team()));
drop policy if exists "team reads packages" on public.packages;
create policy "team reads packages" on public.packages for select to authenticated using ((select public.is_team()));
drop policy if exists "team reads reservations" on public.reservations;
create policy "team reads reservations" on public.reservations for select to authenticated using ((select public.is_team()));
drop policy if exists "admins manage their devices" on public.admin_devices;
drop policy if exists "team manages its devices" on public.admin_devices;
create policy "team manages its devices" on public.admin_devices for all to authenticated
  using ((select public.is_team())) with check ((select public.is_team()) and user_id = (select auth.uid()));

-- the main admin sees the list, changes edit / view and removes people. Nobody can touch the main admin or make a second one,
-- and people are added only by the Edge Function, after they accept the invitation
revoke all on public.admins from anon, authenticated;
grant select, delete, update (role) on public.admins to authenticated;
grant all on public.admins to service_role;
drop policy if exists "main admin sees the team" on public.admins;
create policy "main admin sees the team" on public.admins for select to authenticated using ((select public.is_admin()));
drop policy if exists "main admin changes access" on public.admins;
create policy "main admin changes access" on public.admins for update to authenticated
  using ((select public.is_admin()) and role <> 'owner') with check ((select public.is_admin()) and role <> 'owner');
drop policy if exists "main admin removes people" on public.admins;
create policy "main admin removes people" on public.admins for delete to authenticated using ((select public.is_admin()) and role <> 'owner');

-- someone who was removed gets no more notifications with guest names
create or replace function private.forget_devices() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.admin_devices where user_id = old.user_id;
  return null;
end $$;
revoke all on function private.forget_devices from public, anon, authenticated;
drop trigger if exists forget_devices on public.admins;
create trigger forget_devices after delete on public.admins for each row execute function private.forget_devices();

-- open invitations. Only a fingerprint of the secret link is kept
create table if not exists public.admin_invites (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and length(email) <= 254),
  role text not null check (role in ('editor', 'viewer')),
  token_hash text not null unique,
  mail_code uuid unique, -- together with mail_token: filled for the few seconds it takes to send the email
  mail_token text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
alter table public.admin_invites enable row level security;
revoke all on public.admin_invites from anon, authenticated;
grant select (id, email, role, created_at, expires_at), delete on public.admin_invites to authenticated;
grant all on public.admin_invites to service_role;
drop policy if exists "main admin sees invitations" on public.admin_invites;
create policy "main admin sees invitations" on public.admin_invites for select to authenticated using ((select public.is_admin()));
drop policy if exists "main admin cancels invitations" on public.admin_invites;
create policy "main admin cancels invitations" on public.admin_invites for delete to authenticated using ((select public.is_admin()));

-- for the Edge Function: someone who already has a login (was on the team before)
create or replace function public.login_id(p_email text) returns uuid
language sql stable security definer set search_path = '' as $$
  select id from auth.users where lower(email) = lower(p_email) limit 1
$$;
revoke all on function public.login_id from public, anon, authenticated;
grant execute on function public.login_id to service_role;
