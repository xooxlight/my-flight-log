import Link from 'next/link';
import { BackIcon } from '@/components/Icons';
import { themeFor } from '@/lib/airlines';
import { destLabel, tripDays } from '@/lib/format';
import LoadError from '@/components/LoadError';
import { listTrips } from '@/lib/trips';

export default async function Timeline() {
  let trips: Awaited<ReturnType<typeof listTrips>>;
  try {
    trips = await listTrips();
  } catch (e) {
    return <LoadError message={e instanceof Error ? e.message : String(e)} />;
  }
  const byYear = new Map<number, { code: string; days: number; name: string; month: number }[]>();
  for (const t of trips) {
    const y = Number(t.start_date.slice(0, 4));
    const name = t.destinations.length === 1 ? t.destinations[0].city || t.destinations[0].country : destLabel(t);
    if (!byYear.has(y)) byYear.set(y, []);
    byYear.get(y)!.push({ code: t.airline.code, days: tripDays(t), name, month: Number(t.start_date.slice(5, 7)) });
  }

  const ys = [...byYear.keys()];
  const years = ys.length
    ? Array.from({ length: Math.max(...ys) - Math.min(...ys) + 1 }, (_, i) => Math.max(...ys) - i).map((year) => {
        const list = byYear.get(year) ?? [];
        return { year, list, days: list.reduce((n, x) => n + x.days, 0) };
      })
    : [];
  const max = Math.max(1, ...years.map((y) => y.days));
  const totalDays = years.reduce((n, y) => n + y.days, 0);
  const mostOften = [...years].sort((a, b) => b.list.length - a.list.length || b.year - a.year)[0];
  const longest = [...years].sort((a, b) => b.days - a.days || b.year - a.year)[0];

  return (
    <main className="shell">
      <header className="subbar">
        <Link href="/" className="round ghost" aria-label="모아보기로 돌아가기"><BackIcon /></Link>
        <h1>연도별 여행</h1>
      </header>
      <div className="content" style={{ gap: 14 }}>
        <section className="card summary">
          <div><span>여행한 날</span><b>{totalDays}일</b></div>
          <div><span>가장 자주 간 해</span><b>{mostOften?.year ?? '—'}</b>{mostOften && <span>{mostOften.list.length}번</span>}</div>
          <div><span>가장 오래 다닌 해</span><b>{longest?.year ?? '—'}</b>{longest && <span>{longest.days}일</span>}</div>
        </section>
        <p className="muted" style={{ margin: 0, fontSize: 12 }}>막대 길이는 그해 여행한 날 수, 색은 항공사예요.</p>
        <ol className="years">
          {years.map((y) => (
            <li key={y.year}>
              <span className={`y ${y.days ? '' : 'none'}`}>{y.year}</span>
              <div className="col">
                <div className="bar-row">
                  <div className="bar" role="img" aria-label={`${y.year}년 ${y.days}일`}>
                    {y.list.map((x, i) => (
                      <span key={i} style={{ width: `${(x.days / max) * 100}%`, background: themeFor(x.code).seg }} />
                    ))}
                  </div>
                  <span className={`bar-label ${y.days ? '' : 'none'}`}>{y.days ? `${y.list.length}번 · ${y.days}일` : '—'}</span>
                </div>
                <span className="names">{y.days ? y.list.map((x) => `${x.month}월 ${x.name}`).join(' / ') : '여행 없음'}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
