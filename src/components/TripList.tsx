'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { themeFor, themeVars } from '@/lib/airlines';
import { airportCity } from '@/lib/airports';
import { dash, destLabel, dotDate, stopDates, stopNights, tripLength } from '@/lib/format';
import type { Flight, Trip } from '@/lib/types';
import { CloseIcon, EditIcon, FlipIcon, PlaneIcon } from './Icons';

type Props = {
  trips: Trip[];
  initialOpen: string | null;
  totals: { trips: number; flights: number };
  airlines: { code: string; name: string; trips: number; flights: number }[];
  countries: { name: string; count: number }[];
  groups: { country: string; cities: string[] }[];
  cityCount: number;
};

type Panel = 'airlines' | 'countries' | 'cities' | null;

export default function TripList({ trips, initialOpen, totals, airlines, countries, groups, cityCount }: Props) {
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
        {trips.length === 0 && (
          <div className="empty">
            <p style={{ margin: 0 }}>첫 여행을 추가해 보세요.</p>
            <Link href="/trips/new" className="primary" style={{ maxWidth: 220 }}>새 여행 추가</Link>
          </div>
        )}
        {numbered.map(({ t, n }) => (
          <TripCard
            key={t.id}
            trip={t}
            n={n}
            open={openId === t.id}
            flipped={flipped === t.id}
            onToggle={() => setOpenId((cur) => (cur === t.id ? null : t.id))}
            onFlip={() => setFlipped((cur) => (cur === t.id ? null : t.id))}
          />
        ))}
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

function TripCard({ trip: t, n, open, flipped, onToggle, onFlip }: { trip: Trip; n: number; open: boolean; flipped: boolean; onToggle: () => void; onFlip: () => void }) {
  const out = t.flights.find((f) => f.direction === 'outbound') ?? t.flights[0];
  const ret = t.flights.find((f) => f.direction === 'return');
  const legs = [out, ret].filter(Boolean) as Flight[];
  const bodyId = `trip-body-${t.id}`;
  const retNote = ret && out && ret.from !== out.to ? `오는 편 ${ret.from} 출발` : '';

  return (
    <article id={`trip-${t.id}`} className="pass" style={themeVars(t.airline.code)}>
      <button type="button" className="pass-head" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
        <span className="badge">{t.airline.code}</span>
        <span className="pass-title">
          <b>{destLabel(t)}</b>
          <span>{t.airline.nameKo} · {t.start_date.slice(0, 4)}</span>
        </span>
        <span className="pass-to">{out?.to}</span>
      </button>

      {open && (
        <div className="pass-body" id={bodyId}>
          {!flipped ? (
            <>
              {out && (
                <div className="route">
                  <div><small>{airportCity(out.from)}</small><strong>{out.from}</strong></div>
                  <PlaneIcon />
                  <div><small>{airportCity(out.to)}</small><strong>{out.to}</strong></div>
                </div>
              )}
              {legs.map((l) => (
                <div className="leg" key={l.direction}>
                  <div className="leg-head">
                    <b>{l.direction === 'outbound' ? '가는 편' : '오는 편'} · {dash(l.flightNo)}{l.delayNote ? ' · 지연' : ''}</b>
                    <span>{dotDate(l.date)} · {l.from} → {l.to}</span>
                  </div>
                  <div className="leg-grid">
                    <span className="k">출발</span><span className="k">도착</span><span className="k">좌석</span><span className="k">등급</span><span className="k">기종</span>
                    <span className="v">{dash(l.departureTime)}</span><span className="v">{dash(l.arrivalTime)}</span><span className="v">{dash(l.seat)}</span><span className="v">{dash(l.cabinClass)}</span><span className="v">{dash(l.aircraftType)}</span>
                  </div>
                </div>
              ))}
              {t.stops.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <span className="lbl">여정 · {t.stops.length}개 도시</span>
                  <ol className="stops">
                    {t.stops.map((s, i) => (
                      <li key={i} className={s.dayTrip ? 'daytrip' : undefined}>
                        <span className="city">{s.city}</span>
                        <span className="when">{stopDates(s)} · {stopNights(s)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </>
          ) : (
            <>
              <span className="lbl">카드 뒷면</span>
              {legs.map((l) => (
                <div className="back-item" key={l.direction}>
                  <span className="lbl">{l.direction === 'outbound' ? '가는 편' : '오는 편'} 출발 터미널</span>
                  <span className="v">{dash(l.terminal)}</span>
                </div>
              ))}
              <div className="back-item"><span className="lbl">동행자</span><span className="v">{t.companions || '아직 기록 없음'}</span></div>
              <div className="back-item"><span className="lbl">메모</span><span className="v">{t.memo || '아직 기록 없음'}</span></div>
            </>
          )}
          <div className="perforation" />
          <div className="pass-foot">
            <span>{retNote}</span>
            <span className="code">{n}번째 여행 · {tripLength(t)}</span>
          </div>
          <div className="pass-buttons">
            <button type="button" className="pass-btn" onClick={onFlip}><FlipIcon />{flipped ? '앞면 보기' : '뒷면 보기'}</button>
            <Link href={`/trips/${t.id}/edit`} className="pass-btn"><EditIcon />고치기</Link>
          </div>
        </div>
      )}
    </article>
  );
}
