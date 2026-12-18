import type { Metadata } from 'next';
import TripList from '@/components/TripList';
import { summarize } from '@/lib/summary';
import { getSharedLog } from '@/lib/trips';

export const metadata: Metadata = {
  title: '공유된 여행 기록 · MyFlightLog',
  description: '보딩패스로 모아 보는 여행 기록이에요.',
};

export default async function SharedLog({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let trips;
  try {
    trips = await getSharedLog(token);
  } catch (e) {
    return <Message title="기록을 불러오지 못했어요" body={e instanceof Error ? e.message : String(e)} />;
  }
  if (!trips) return <Message title="열 수 없는 링크예요" body="주소가 틀렸거나, 공유가 꺼진 기록이에요." />;
  const s = summarize(trips);

  return (
    <main className="shell">
      <header className="top">
        <div>
          <h1>여행 기록</h1>
          <p>{s.subtitle}</p>
        </div>
      </header>
      <TripList
        mode="shared"
        trips={trips}
        initialOpen={trips[trips.length - 1]?.id ?? null}
        totals={s.totals}
        airlines={s.airlines}
        countries={s.countries}
        groups={s.groups}
        cityCount={s.cityCount}
      />
      <p className="shared-note" style={{ paddingBottom: 24 }}>MyFlightLog · 보딩패스로 모아 보는 여행 기록</p>
    </main>
  );
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <main className="shell">
      <div className="center">
        <div className="login">
          <h1>{title}</h1>
          <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.6, overflowWrap: 'anywhere' }}>{body}</p>
        </div>
      </div>
    </main>
  );
}
