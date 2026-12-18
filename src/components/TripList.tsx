'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { themeFor } from '@/lib/airlines';
import type { PublicTrip, Trip } from '@/lib/types';
import { CloseIcon } from './Icons';
import TripPass from './TripPass';

type Props = {
  /** owner: 내 화면 (고치기·공유), shared: 공유 링크로 연 읽기 전용 화면 */
  mode: 'owner' | 'shared';
  trips: PublicTrip[];
  initialOpen: string | null;
  totals: { trips: number; flights: number };
  airlines: { code: string; name: string; trips: number; flights: number }[];
  countries: { name: string; count: number }[];
  groups: { country: string; cities: string[] }[];
  cityCount: number;
};

type Panel = 'airlines' | 'countries' | 'cities' | null;

export default function TripList({ mode, trips, initialOpen, totals, airlines, countries, groups, cityCount }: Props) {
  const [openId, setOpenId] = useState<string | null>(initialOpen);
  const [flipped, setFlipped] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel>(null);

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPanel(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel]);

  useEffect(() => {
    if (initialOpen && initialOpen !== trips[trips.length - 1]?.id) {
      document.getElementById(`trip-${initialOpen}`)?.scrollIntoView({ block: 'start' });
    }
  }, [initialOpen, trips]);

  const toggle = (p: Exclude<Panel, null>) => setPanel((cur) => (cur === p ? null : p));
  const title =
    panel === 'countries' ? `다녀온 나라 ${countries.length}곳` : panel === 'cities' ? `다녀온 도시 ${cityCount}곳` : `타 본 항공사 ${airlines.length}곳`;

  const numbered = trips.map((t, i) => ({ t, n: i + 1 })).reverse();

  return (
    <>
      <div style={{ padding: '0 20px 14px' }}>
        <div className="stats">
          <div className="stat"><b>{totals.trips}</b><span>여행</span></div>
          <div className="stat"><b>{totals.flights}</b><span>항공편</span></div>
          <button type="button" className="stat" aria-expanded={panel === 'airlines'} onClick={() => toggle('airlines')}><b>{airlines.length}</b><span>항공사</span></button>
          <button type="button" className="stat" aria-expanded={panel === 'countries'} onClick={() => toggle('countries')}><b>{countries.length}</b><span>나라</span></button>
          <button type="button" className="stat" aria-expanded={panel === 'cities'} onClick={() => toggle('cities')}><b>{cityCount}</b><span>도시</span></button>
        </div>
      </div>

      <div className="content">
        {trips.length === 0 && mode === 'shared' && (
          <div className="empty"><p style={{ margin: 0 }}>아직 기록한 여행이 없어요.</p></div>
        )}
        {trips.length === 0 && mode === 'owner' && (
          <div className="empty">
            <p style={{ margin: 0 }}>첫 여행을 추가해 보세요.</p>
            <Link href="/trips/new" className="primary" style={{ maxWidth: 220 }}>새 여행 추가</Link>
          </div>
        )}
        {numbered.map(({ t, n }) => {
          const common = {
            n,
            open: openId === t.id,
            flipped: flipped === t.id,
            onToggle: () => setOpenId((cur) => (cur === t.id ? null : t.id)),
            onFlip: () => setFlipped((cur) => (cur === t.id ? null : t.id)),
          };
          return mode === 'owner'
            ? <TripPass key={t.id} mode="owner" trip={t as Trip} {...common} />
            : <TripPass key={t.id} mode="shared" trip={t} {...common} />;
        })}
      </div>

      {panel && (
        <div className="dialog-wrap">
          <button type="button" className="scrim" aria-label="목록 닫기" onClick={() => setPanel(null)} />
          <div role="dialog" aria-modal="true" aria-label={title} className="dialog">
            <div className="dialog-head">
              <h2>{title}</h2>
              <button type="button" className="round ghost" aria-label="닫기" onClick={() => setPanel(null)} autoFocus><CloseIcon /></button>
            </div>
            {panel === 'countries' && (
              <div className="chips">
                {countries.map((c) => (
                  <span key={c.name} className="chip">{c.name} <span className="muted">{c.count}회</span></span>
                ))}
              </div>
            )}
            {panel === 'cities' && (
              <div className="rows">
                {groups.map((g) => (
                  <div key={g.country} className="row"><span className="k">{g.country}</span><span className="grow">{g.cities.join(' · ') || '—'}</span></div>
                ))}
              </div>
            )}
            {panel === 'airlines' && (
              <div className="rows">
                {airlines.map((a) => {
                  const th = themeFor(a.code);
                  return (
                    <div key={a.code} className="row" style={{ fontSize: 14 }}>
                      <span className="badge" style={{ background: th.bg, color: th.fg, border: '1px solid rgba(15,23,42,0.12)', width: 32, height: 32, fontSize: 11 }}>{a.code}</span>
                      <span className="grow" style={{ fontWeight: 500 }}>{a.name}</span>
                      <span className="muted" style={{ fontSize: 13 }}>여행 {a.trips}회 · {a.flights}편</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
