import Link from 'next/link';
import { BarsIcon, PlusIcon } from '@/components/Icons';
import LoadError from '@/components/LoadError';
import SiteShareButton from '@/components/SiteShareButton';
import TripList from '@/components/TripList';
import { summarize } from '@/lib/summary';
import { getSiteShareToken, listTrips } from '@/lib/trips';
import { signOut } from './login/actions';

export default async function Home({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = await searchParams;
  let trips: Awaited<ReturnType<typeof listTrips>>;
  let shareToken: string | null;
  try {
    [trips, shareToken] = await Promise.all([listTrips(), getSiteShareToken()]);
  } catch (e) {
    return <LoadError message={e instanceof Error ? e.message : String(e)} />;
  }
  const s = summarize(trips);

  return (
    <main className="shell">
      <header className="top">
        <div className="top-row">
          <div>
            <h1>내 여행 기록</h1>
            <p>{s.subtitle}</p>
          </div>
          <div className="actions">
            <SiteShareButton initialToken={shareToken} />
            <Link href="/timeline" className="round" aria-label="연도별 여행 보기"><BarsIcon /></Link>
            <Link href="/trips/new" className="round dark" aria-label="새 여행 추가"><PlusIcon /></Link>
          </div>
        </div>
      </header>
      <TripList
        mode="owner"
        trips={trips}
        initialOpen={open ?? trips[trips.length - 1]?.id ?? null}
        totals={s.totals}
        airlines={s.airlines}
        countries={s.countries}
        groups={s.groups}
        cityCount={s.cityCount}
      />
      <form action={signOut} style={{ textAlign: 'center', paddingBottom: 24 }}>
        <button type="submit" className="textbtn">로그아웃</button>
      </form>
    </main>
  );
}
