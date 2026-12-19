-- Each duration of a trip has its own hotels (packages) and its own program link, so one trip can be sold as 4 or 5 days.
-- Run once in the SQL Editor. option_id null = the package is for every duration.
begin;
alter table public.packages add column if not exists option_id uuid references public.trip_options on delete cascade;
create index if not exists packages_option_id_idx on public.packages (option_id);

-- trips with one duration: what they have now belongs to that duration
update public.packages p set option_id = o.id
from public.trip_options o
where o.trip_id = p.trip_id and p.option_id is null
  and (select count(*) from public.trip_options x where x.trip_id = p.trip_id) = 1;

-- the program link was saved under the trip, now under the duration
update public.page_content c set updated_at = now(), value = c.value || (
  select coalesce(jsonb_object_agg(o.id::text, c.value -> o.trip_id::text), '{}')
  from public.trip_options o where c.value ? o.trip_id::text and not c.value ? o.id::text)
where c.key = 'trip_links';

-- same as before, plus: the package must belong to the duration of the chosen date
create or replace function public.create_reservation(
  departure_id uuid, package_id uuid, travellers int,
  name text, phone text, email text default null, notes text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_trip uuid;
  v_option uuid;
  v_seats int;
  v_price int;
  v_taken int;
  v_id uuid;
begin
  -- lock the departure row so two bookings can't both take the last seats
  select o.trip_id, o.id, d.seats into v_trip, v_option, v_seats
  from public.departures d
  join public.trip_options o on o.id = d.option_id
  join public.trips t on t.id = o.trip_id
  where d.id = create_reservation.departure_id and t.published and d.departs_on >= current_date
  for update of d;
  if not found then raise exception 'This departure is no longer available.'; end if;

  select p.price_egp into v_price from public.packages p
  where p.id = create_reservation.package_id and p.trip_id = v_trip and coalesce(p.option_id, v_option) = v_option;
  if not found then raise exception 'This package is not available for this trip.'; end if;

  if v_seats is not null then
    select coalesce(sum(r.travellers), 0) into v_taken from public.reservations r
    where r.departure_id = create_reservation.departure_id and r.status <> 'cancelled';
    if v_taken + travellers > v_seats then
      raise exception 'Only % seat(s) left on this departure.', greatest(v_seats - v_taken, 0);
    end if;
  end if;

  insert into public.reservations (departure_id, package_id, travellers, total_egp, name, phone, email, notes)
  values (create_reservation.departure_id, create_reservation.package_id, travellers, v_price * travellers,
          trim(name), trim(phone), nullif(trim(email), ''), nullif(trim(notes), ''))
  returning id into v_id;
  return v_id;
exception
  when check_violation then raise exception 'Please check your name, phone and email.';
end $$;
commit;

notify pgrst, 'reload schema';
