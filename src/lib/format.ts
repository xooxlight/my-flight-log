import type { Stop, Trip } from './types';

const DAY = 86_400_000;

export const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / DAY);

/** 2024-11-28 → 2024.11.28 */
export const dotDate = (d: string | null | undefined) => (d ? d.replaceAll('-', '.') : '—');

/** 2024-11-28 → 11.28 */
export const shortDate = (d: string) => d.slice(5).replace('-', '.');

export const tripLength = (t: Pick<Trip, 'start_date' | 'end_date'>) => {
  const n = daysBetween(t.start_date, t.end_date);
  return n <= 0 ? '당일' : `${n}박 ${n + 1}일`;
};

export const tripDays = (t: Pick<Trip, 'start_date' | 'end_date'>) =>
  Math.max(1, daysBetween(t.start_date, t.end_date) + 1);

export const dash = (v: string | null | undefined) => (v && v.trim() ? v : '—');

/** 카드 제목: "영국 · 프랑스", 한 나라면 "일본 도쿄" */
export const destLabel = (t: Pick<Trip, 'destinations'>) => {
  const d = t.destinations ?? [];
  if (d.length === 0) return '여행지 미정';
  if (d.length === 1) {
    const { country, city } = d[0];
    return city && city !== country ? `${country} ${city}` : country;
  }
  return d.map((x) => x.country).join(' · ');
};

export const stopDates = (s: Stop) =>
  s.arrive === s.leave ? shortDate(s.arrive) : `${shortDate(s.arrive)} – ${shortDate(s.leave)}`;

export const stopNights = (s: Stop) => (s.dayTrip || s.nights === 0 ? '당일치기' : `${s.nights}박`);

/** 나라 · 도시 집계: 여정이 있으면 여정 도시, 없으면 여행지 도시 */
export function collectPlaces(trips: Pick<Trip, 'destinations' | 'stops'>[]) {
  const countryTrips = new Map<string, number>();
  const citiesByCountry = new Map<string, Set<string>>();
  const codeToCountry = new Map<string, string>();

  for (const t of trips) {
    const seen = new Set<string>();
    for (const d of t.destinations ?? []) {
      if (d.countryCode) codeToCountry.set(d.countryCode, d.country);
      if (!seen.has(d.country)) {
        seen.add(d.country);
        countryTrips.set(d.country, (countryTrips.get(d.country) ?? 0) + 1);
      }
      if (!citiesByCountry.has(d.country)) citiesByCountry.set(d.country, new Set());
    }
    const addCity = (country: string, city: string) => {
      if (!citiesByCountry.has(country)) citiesByCountry.set(country, new Set());
      citiesByCountry.get(country)!.add(city);
    };
    if (t.stops?.length) {
      for (const s of t.stops) {
        const country =
          (s.countryCode && codeToCountry.get(s.countryCode)) ||
          t.destinations.find((d) => d.countryCode && d.countryCode === s.countryCode)?.country ||
          (t.destinations.length === 1 ? t.destinations[0].country : '기타');
        addCity(country, s.city);
      }
    } else {
      for (const d of t.destinations ?? []) if (d.city) addCity(d.country, d.city);
    }
  }

  const countries = [...countryTrips.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));
  const groups = countries.map(({ name }) => ({
    country: name,
    cities: [...(citiesByCountry.get(name) ?? [])],
  }));
  const cityCount = groups.reduce((n, g) => n + g.cities.length, 0);
  return { countries, groups, cityCount };
}
