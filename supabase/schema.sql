-- MyFlightLog 데이터베이스 스키마
-- Supabase 대시보드 > SQL Editor 에 붙여 넣고 Run 하세요. 한 번만 실행하면 돼요.

create table if not exists public.trips (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  start_date    date not null,
  end_date      date not null,
  -- { code, nameKo, nameEn }
  airline       jsonb not null,
  -- [{ country, city, countryCode }]
  destinations  jsonb not null default '[]'::jsonb,
  -- [{ direction, date, flightNo, from, to, departureTime, arrivalTime, seat, cabinClass, aircraftType, terminal, delayNote? }]
  flights       jsonb not null default '[]'::jsonb,
  -- [{ city, cityEn, countryCode, arrive, leave, nights, dayTrip, dayTripFrom }]
  stops         jsonb not null default '[]'::jsonb,
  companions    text,
  memo          text,
  -- 가져온 원본 데이터의 확인용 메모 (화면에는 표시하지 않음)
  source_notes  text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint trips_dates_ok check (end_date >= start_date)
);

create index if not exists trips_owner_start_idx on public.trips (owner_id, start_date desc);

-- 수정 시각 자동 갱신
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trips_touch_updated_at on public.trips;
create trigger trips_touch_updated_at
  before update on public.trips
  for each row execute function public.touch_updated_at();

-- 로그인한 사용자에게 표 권한을 줘요 (새 Supabase 프로젝트는 자동으로 주지 않아요). 실제로 볼 수 있는 행은 아래 정책이 정해요.
grant select, insert, update, delete on public.trips to authenticated;

-- 행 수준 보안: 로그인한 주인만 자기 여행을 보고 고칠 수 있어요.
alter table public.trips enable row level security;

drop policy if exists "owner can read" on public.trips;
create policy "owner can read" on public.trips
  for select to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "owner can insert" on public.trips;
create policy "owner can insert" on public.trips
  for insert to authenticated with check (owner_id = (select auth.uid()));

drop policy if exists "owner can update" on public.trips;
create policy "owner can update" on public.trips
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "owner can delete" on public.trips;
create policy "owner can delete" on public.trips
  for delete to authenticated using (owner_id = (select auth.uid()));
