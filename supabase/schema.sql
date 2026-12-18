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

-- ---------- 티켓 공유 링크 ----------
-- 공유를 켠 여행에만 추측할 수 없는 토큰이 붙어요. 토큰을 아는 사람은 로그인 없이 그 티켓 하나만 볼 수 있어요.
alter table public.trips add column if not exists share_token uuid unique;

-- 공유 화면에 보낼 값만 골라 돌려줘요. 동행자, 메모, 원본 메모, 주인 정보는 보내지 않아요.
-- trip_number 는 주인의 몇 번째 여행인지예요 (출발일 순서).
create or replace function public.get_shared_trip(token uuid)
returns table (
  start_date date,
  end_date date,
  airline jsonb,
  destinations jsonb,
  flights jsonb,
  stops jsonb,
  trip_number bigint
)
language sql stable security definer set search_path = '' as $$
  select t.start_date, t.end_date, t.airline, t.destinations, t.flights, t.stops,
    (select count(*) from public.trips o where o.owner_id = t.owner_id and o.start_date <= t.start_date)
  from public.trips t
  where token is not null and t.share_token = token;
$$;

revoke all on function public.get_shared_trip(uuid) from public;
grant execute on function public.get_shared_trip(uuid) to anon, authenticated;

-- ---------- 전체 여행 기록 공유 링크 ----------
-- 주인마다 링크 하나. 행이 있으면 공유 중, 지우면 공유가 꺼지고 예전 주소는 열리지 않아요.
create table if not exists public.share_links (
  owner_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  token       uuid not null unique,
  created_at  timestamptz not null default now()
);

grant select, insert, update, delete on public.share_links to authenticated;
alter table public.share_links enable row level security;

drop policy if exists "owner manages share link" on public.share_links;
create policy "owner manages share link" on public.share_links
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- 공유 링크로 주인의 모든 여행을 출발일 순서로 돌려줘요. 동행자, 메모, 원본 메모, 주인 정보는 보내지 않아요.
-- 링크가 없거나 꺼졌으면 빈 결과예요.
create or replace function public.get_shared_log(token uuid)
returns table (
  id uuid,
  start_date date,
  end_date date,
  airline jsonb,
  destinations jsonb,
  flights jsonb,
  stops jsonb
)
language sql stable security definer set search_path = '' as $$
  select t.id, t.start_date, t.end_date, t.airline, t.destinations, t.flights, t.stops
  from public.trips t
  join public.share_links s on s.owner_id = t.owner_id
  where token is not null and s.token = token
  order by t.start_date, t.created_at;
$$;

revoke all on function public.get_shared_log(uuid) from public;
grant execute on function public.get_shared_log(uuid) to anon, authenticated;
