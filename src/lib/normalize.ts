import { COUNTRY_CODES } from './countries';
import { daysBetween } from './format';
import type { Destination, Flight, Stop, TripInput } from './types';

const str = (v: unknown, max = 500) => {
  if (typeof v !== 'string') return null;
  const s = v.trim().slice(0, max);
  return s ? s : null;
};
const upper = (v: unknown, max = 20) => str(v, max)?.toUpperCase() ?? null;
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const time = (v: unknown) => (typeof v === 'string' && /^\d{2}:\d{2}$/.test(v) ? v : null);

export class InputError extends Error {}

/** 폼에서 온 값을 저장할 모양으로 다듬고 검사해요. 빈 칸은 null 로 남겨요. */
export function normalizeTrip(raw: unknown): TripInput {
  const r = (raw ?? {}) as Record<string, unknown>;
  const a = (r.airline ?? {}) as Record<string, unknown>;
  const airline = {
    code: upper(a.code, 3) ?? '',
    nameKo: str(a.nameKo, 60) ?? '',
    nameEn: str(a.nameEn, 60) ?? '',
  };
  if (!airline.code || !airline.nameKo) throw new InputError('항공사를 골라 주세요.');

  const flights: Flight[] = (Array.isArray(r.flights) ? r.flights : [])
    .map((f: Record<string, unknown>, i: number): Flight | null => {
      if (!isDate(f.date)) return null;
      const from = upper(f.from, 3);
      const to = upper(f.to, 3);
      if (!from || !to) throw new InputError(`${i === 0 ? '가는 편' : '오는 편'}의 출발·도착 공항을 적어 주세요.`);
      const flight: Flight = {
        direction: f.direction === 'return' ? 'return' : 'outbound',
        date: f.date,
        flightNo: upper(f.flightNo, 10),
        from,
        to,
        departureTime: time(f.departureTime),
        arrivalTime: time(f.arrivalTime),
        seat: upper(f.seat, 6),
        cabinClass: str(f.cabinClass, 20),
        aircraftType: upper(f.aircraftType, 20),
        terminal: upper(f.terminal, 10),
      };
      const delay = str(f.delayNote, 200);
      if (delay) flight.delayNote = delay;
      return flight;
    })
    .filter((f): f is Flight => f !== null);
  if (!flights.some((f) => f.direction === 'outbound')) throw new InputError('가는 편 날짜를 적어 주세요.');

  const outbound = flights.find((f) => f.direction === 'outbound')!;
  const ret = flights.find((f) => f.direction === 'return');
  const start_date = outbound.date;
  const end_date = ret?.date ?? outbound.date;
  if (end_date < start_date) throw new InputError('오는 편 날짜가 가는 편보다 빨라요.');

  const destinations: Destination[] = (Array.isArray(r.destinations) ? r.destinations : [])
    .map((d: Record<string, unknown>) => {
      const country = str(d.country, 40) ?? '';
      return { country, city: str(d.city, 60), countryCode: upper(d.countryCode, 2) ?? COUNTRY_CODES[country] ?? null };
    })
    .filter((d) => d.country);
  if (destinations.length === 0) throw new InputError('여행한 나라를 하나 이상 적어 주세요.');

  const overnight: Stop[] = [];
  const stops: Stop[] = (Array.isArray(r.stops) ? r.stops : [])
    .map((s: Record<string, unknown>): Stop | null => {
      const city = str(s.city, 60);
      if (!city) return null;
      if (!isDate(s.arrive) || !isDate(s.leave)) throw new InputError(`${city}의 도착·떠난 날짜를 적어 주세요.`);
      if (s.leave < s.arrive) throw new InputError(`${city}의 떠난 날짜가 도착보다 빨라요.`);
      const nights = daysBetween(s.arrive, s.leave);
      const dayTrip = nights === 0;
      const base = dayTrip
        ? [...overnight].reverse().find((o) => o.arrive <= (s.arrive as string) && (s.arrive as string) <= o.leave)
        : undefined;
      const stop: Stop = {
        city,
        cityEn: str(s.cityEn, 60),
        countryCode: upper(s.countryCode, 2),
        arrive: s.arrive,
        leave: s.leave,
        nights,
        dayTrip,
        dayTripFrom: dayTrip ? base?.city ?? null : null,
      };
      const note = str(s.note, 200);
      if (note) stop.note = note;
      if (!dayTrip) overnight.push(stop);
      return stop;
    })
    .filter((s): s is Stop => s !== null);

  return {
    id: str(r.id, 64) ?? undefined,
    start_date,
    end_date,
    airline,
    destinations,
    flights,
    stops,
    companions: str(r.companions, 200),
    memo: str(r.memo, 4000),
  };
}
