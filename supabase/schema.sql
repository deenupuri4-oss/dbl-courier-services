create extension if not exists pgcrypto;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  customer_name text not null,
  phone text not null,
  pickup_address text not null,
  delivery_address text not null,
  vehicle_type text not null check (vehicle_type in ('Bolero Pickup','Tata Ace','6 Wheeler Truck')),
  goods_description text not null,
  pickup_date date not null,
  fare_type text not null check (fare_type in ('per_km','fixed')),
  distance_km numeric(10,2),
  quoted_amount numeric(12,2),
  status text not null default 'pending' check (status in ('pending','confirmed','vehicle_assigned','picked_up','in_transit','out_for_delivery','delivered','cancelled')),
  driver_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  provider text not null check (provider in ('razorpay','cash','upi_manual')),
  provider_order_id text,
  provider_payment_id text,
  amount_paise bigint,
  status text not null default 'created' check (status in ('created','paid','failed','refunded','cash_due','cash_received')),
  created_at timestamptz not null default now()
);

create table if not exists public.vehicle_locations (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  booking_reference text not null,
  latitude double precision not null check(latitude between -90 and 90),
  longitude double precision not null check(longitude between -180 and 180),
  recorded_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  vehicle_type text not null check (vehicle_type in ('Bolero Pickup','Tata Ace','6 Wheeler Truck')),
  registration_number text unique,
  driver_name text,
  driver_phone text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.fare_rates (
  id uuid primary key default gen_random_uuid(),
  vehicle_type text unique not null,
  base_fare numeric(12,2) not null default 0,
  per_km_rate numeric(12,2),
  fixed_fare numeric(12,2),
  updated_at timestamptz not null default now()
);

alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.vehicle_locations enable row level security;
alter table public.vehicles enable row level security;
alter table public.fare_rates enable row level security;

-- No anonymous table policies by design. Use server-side API routes with service role
-- only after adding admin/driver/customer authentication and authorization.
-- Never put SUPABASE_SERVICE_ROLE_KEY in NEXT_PUBLIC_* variables.

insert into public.fare_rates(vehicle_type,base_fare,per_km_rate,fixed_fare)
values ('Bolero Pickup',0,null,null),('Tata Ace',0,null,null),('6 Wheeler Truck',0,null,null)
on conflict(vehicle_type) do nothing;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists bookings_touch_updated_at on public.bookings;
create trigger bookings_touch_updated_at before update on public.bookings
for each row execute function public.touch_updated_at();
