import type { Metadata } from 'next';
import { cache } from 'react';
import SharedPass from '@/components/SharedPass';
import { destLabel } from '@/lib/format';
import { getSharedTrip } from '@/lib/trips';

const load = cache(getSharedTrip);

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const trip = await load(token).catch(() => null);
  if (!trip) return { title: '공유된 티켓 · MyFlightLog' };
  return {
    title: `${destLabel(trip)} · ${trip.airline.nameKo} ${trip.start_date.slice(0, 4)}`,
    description: '보딩패스로 모아 보는 여행 기록에서 공유한 티켓이에요.',
  };
}

export default async function SharedTicket({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let trip;
  try {
    trip = await load(token);
  } catch (e) {
    return <Message title="티켓을 불러오지 못했어요" body={e instanceof Error ? e.message : String(e)} />;
  }
  if (!trip) return <Message title="열 수 없는 링크예요" body="주소가 틀렸거나, 공유가 꺼진 티켓이에요." />;

  return (
    <main className="shell">
      <header className="top">
        <div>
          <h1>공유된 티켓</h1>
          <p>{trip.start_date.replaceAll('-', '.')} – {trip.end_date.replaceAll('-', '.')}</p>
        </div>
      </header>
      <div className="content">
        <SharedPass trip={trip} />
        <p className="shared-note">MyFlightLog · 보딩패스로 모아 보는 여행 기록</p>
      </div>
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
