import Link from 'next/link';
import { BarsIcon, PlusIcon } from '@/components/Icons';
import TripList from '@/components/TripList';
import { collectPlaces } from '@/lib/format';
import { listTrips } from '@/lib/trips';
import LoadError from '@/components/LoadError';
import { signOut } from './login/actions';

export default async function Home({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = await searchParams;
  let trips: Awaited<ReturnType<typeof listTrips>>;
  try {
    trips = await listTrips();
  } catch (e) {
    return <LoadError message={e instanceof Error ? e.message : String(e)} />;
  }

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

  return (
    <main className="shell">
      <header className="top">
        <div className="top-row">
          <div>
            <h1>내 여행 기록</h1>
            <p>{subtitle}</p>
          </div>
          <div className="actions">
            <Link href="/timeline" className="round" aria-label="연도별 여행 보기"><BarsIcon /></Link>
            <Link href="/trips/new" className="round dark" aria-label="새 여행 추가"><PlusIcon /></Link>
          </div>
        </div>
      </header>
      <TripList
        trips={trips}
        initialOpen={open ?? trips[trips.length - 1]?.id ?? null}
        totals={{ trips: trips.length, flights: trips.reduce((n, t) => n + t.flights.length, 0) }}
        airlines={airlines}
        countries={places.countries}
        groups={places.groups}
        cityCount={places.cityCount}
      />
      <form action={signOut} style={{ textAlign: 'center', paddingBottom: 24 }}>
        <button type="submit" className="textbtn">로그아웃</button>
      </form>
    </main>
  );
}
