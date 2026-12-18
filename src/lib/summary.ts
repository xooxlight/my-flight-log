import { collectPlaces } from './format';
import type { PublicTrip } from './types';

/** 목록 위의 부제와 요약 숫자 (항공사·나라·도시) */
export function summarize(trips: PublicTrip[]) {
  const years = trips.map((t) => t.start_date.slice(0, 4));
  const departures = [...new Set(trips.flatMap((t) => t.flights.filter((f) => f.direction === 'outbound').map((f) => f.from)))];
  const subtitle = trips.length
    ? `${years[0]} – ${years[years.length - 1]}${departures.length ? ` · ${departures.join('·')}에서 떠난 여행` : ''}`
    : '아직 기록한 여행이 없어요';

  const airlineCounts = new Map<string, { code: string; name: string; trips: number; flights: number }>();
  for (const t of trips) {
    const a = airlineCounts.get(t.airline.code) ?? { code: t.airline.code, name: t.airline.nameKo, trips: 0, flights: 0 };
    a.trips += 1;
    a.flights += t.flights.length;
    airlineCounts.set(t.airline.code, a);
  }
  const airlines = [...airlineCounts.values()].sort((a, b) => b.trips - a.trips || a.code.localeCompare(b.code));
  const places = collectPlaces(trips);

  return {
    subtitle,
    totals: { trips: trips.length, flights: trips.reduce((n, t) => n + t.flights.length, 0) },
    airlines,
    countries: places.countries,
    groups: places.groups,
    cityCount: places.cityCount,
  };
}
