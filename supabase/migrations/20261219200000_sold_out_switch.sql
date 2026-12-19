-- A "Sold out" switch in the admin, for a whole trip or one date: bookings are closed, the trip stays on the site.
-- Safe to run more than once.
begin;
alter table public.trips add column if not exists sold_out boolean not null default false;
alter table public.departures add column if not exists sold_out boolean not null default false;

-- same as before, plus: no bookings while the trip or the date is closed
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
  v_closed boolean;
begin
  -- lock the departure row so two bookings can't both take the last seats
  select o.trip_id, o.id, d.seats, t.sold_out or d.sold_out into v_trip, v_option, v_seats, v_closed
  from public.departures d
  join public.trip_options o on o.id = d.option_id
  join public.trips t on t.id = o.trip_id
  where d.id = create_reservation.departure_id and t.published and d.departs_on >= current_date
  for update of d;
  if not found then raise exception 'This departure is no longer available.'; end if;
  if v_closed then raise exception 'This trip is sold out.'; end if;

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
