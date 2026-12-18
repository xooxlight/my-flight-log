'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { deleteTrip, saveTrip, type SaveState } from '@/app/trips/actions';
import { KNOWN_AIRLINES, themeVars } from '@/lib/airlines';
import { COUNTRY_CODES } from '@/lib/countries';
import { daysBetween, dotDate } from '@/lib/format';
import type { Airline, Destination, Flight, Stop, Trip } from '@/lib/types';
import { BackIcon, CloseIcon, PlaneIcon } from './Icons';

const CABINS = ['이코노미', '프리미엄 이코노미', '비즈니스', '퍼스트'];
const OTHER = '__other__';

type LegKey = 'outbound' | 'return';
type StopDraft = Partial<Stop> & { city: string; arrive: string; leave: string };

const emptyLeg = (direction: LegKey): Flight => ({
  direction,
  date: '',
  flightNo: null,
  from: direction === 'outbound' ? 'ICN' : '',
  to: direction === 'return' ? 'ICN' : '',
  departureTime: null,
  arrivalTime: null,
  seat: null,
  cabinClass: null,
  aircraftType: null,
  terminal: null,
});

export default function TripForm({ trip }: { trip?: Trip }) {
  const editing = Boolean(trip);
  const [state, action, pending] = useActionState<SaveState, FormData>(saveTrip, {});

  const known = (code: string) => KNOWN_AIRLINES.some((a) => a.code === code);
  const [airlinePick, setAirlinePick] = useState(trip ? (known(trip.airline.code) ? trip.airline.code : OTHER) : 'KE');
  const [customAirline, setCustomAirline] = useState<Airline>(
    trip && !known(trip.airline.code) ? trip.airline : { code: '', nameKo: '', nameEn: '' },
  );
  const airline = airlinePick === OTHER ? customAirline : KNOWN_AIRLINES.find((a) => a.code === airlinePick)!;

  const [legs, setLegs] = useState<Record<LegKey, Flight>>({
    outbound: trip?.flights.find((f) => f.direction === 'outbound') ?? emptyLeg('outbound'),
    return: trip?.flights.find((f) => f.direction === 'return') ?? emptyLeg('return'),
  });
  const [destinations, setDestinations] = useState<Destination[]>(
    trip?.destinations.length ? trip.destinations : [{ country: '', city: null, countryCode: null }],
  );
  const [stops, setStops] = useState<StopDraft[]>(trip?.stops ?? []);
  const [companions, setCompanions] = useState(trip?.companions ?? '');
  const [memo, setMemo] = useState(trip?.memo ?? '');
  const [backOpen, setBackOpen] = useState(Boolean(trip?.companions || trip?.memo || trip?.flights.some((f) => f.terminal)));
  const [confirmDelete, setConfirmDelete] = useState(false);

  const setLeg = (k: LegKey, key: keyof Flight, value: string) =>
    setLegs((cur) => ({ ...cur, [k]: { ...cur[k], [key]: value || null } }));
  const setDest = (i: number, patch: Partial<Destination>) =>
    setDestinations((cur) => cur.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  const setStop = (i: number, patch: Partial<StopDraft>) => setStops((cur) => cur.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  const out = legs.outbound;
  const ret = legs.return;
  const nights = out.date && ret.date ? daysBetween(out.date, ret.date) : null;
  const length = nights !== null && nights >= 0 ? (nights === 0 ? '당일' : `${nights}박 ${nights + 1}일`) : '';

  const payload = {
    id: trip?.id,
    airline,
    flights: [out, ret.date ? ret : null].filter(Boolean),
    destinations,
    stops,
    companions,
    memo,
  };

  const legFields = (k: LegKey, title: string) => {
    const l = legs[k];
    return (
      <fieldset className="section" key={k}>
        <legend>{title}</legend>
        <div className="grid2">
          <label className="field">날짜{k === 'return' ? ' (편도면 비워 두기)' : ''}
            <input type="date" value={l.date} required={k === 'outbound'} onChange={(e) => setLeg(k, 'date', e.target.value)} />
          </label>
          <label className="field">편명 (선택)
            <input className="upper" value={l.flightNo ?? ''} placeholder="KE907" maxLength={10} onChange={(e) => setLeg(k, 'flightNo', e.target.value.toUpperCase())} />
          </label>
          <label className="field">출발 공항
            <input className="upper" value={l.from} placeholder="ICN" maxLength={3} onChange={(e) => setLeg(k, 'from', e.target.value.toUpperCase())} />
          </label>
          <label className="field">도착 공항
            <input className="upper" value={l.to} placeholder="LHR" maxLength={3} onChange={(e) => setLeg(k, 'to', e.target.value.toUpperCase())} />
          </label>
          <label className="field">출발 시각 (선택)
            <input type="time" value={l.departureTime ?? ''} onChange={(e) => setLeg(k, 'departureTime', e.target.value)} />
          </label>
          <label className="field">도착 시각 (선택)
            <input type="time" value={l.arrivalTime ?? ''} onChange={(e) => setLeg(k, 'arrivalTime', e.target.value)} />
          </label>
          <label className="field">좌석 (선택)
            <input className="upper" value={l.seat ?? ''} placeholder="34A" maxLength={6} onChange={(e) => setLeg(k, 'seat', e.target.value.toUpperCase())} />
          </label>
          <label className="field">좌석 등급
            <select value={l.cabinClass ?? ''} onChange={(e) => setLeg(k, 'cabinClass', e.target.value)}>
              <option value="">선택 안 함</option>
              {CABINS.map((c) => <option key={c} value={c}>{c}</option>)}
              {l.cabinClass && !CABINS.includes(l.cabinClass) && <option value={l.cabinClass}>{l.cabinClass}</option>}
            </select>
          </label>
          <label className="field" style={{ gridColumn: 'span 2' }}>기종 (선택)
            <input className="upper" value={l.aircraftType ?? ''} placeholder="B737-800" maxLength={20} onChange={(e) => setLeg(k, 'aircraftType', e.target.value.toUpperCase())} />
          </label>
        </div>
      </fieldset>
    );
  };

  return (
    <main className="shell">
      <header className="subbar">
        <Link href={trip ? `/?open=${trip.id}` : '/'} className="round ghost" aria-label="모아보기로 돌아가기"><BackIcon /></Link>
        <h1>{editing ? '여행 고치기' : '새 여행 추가'}</h1>
      </header>

      <form action={action} className="form" style={{ flex: 1 }}>
        <input type="hidden" name="trip" value={JSON.stringify(payload)} />
        <div className="content" style={{ gap: 16 }}>
          <article aria-label="미리보기" className="preview" style={themeVars(airline.code)}>
            <div className="r">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="badge" style={{ width: 30, height: 30, fontSize: 11 }}>{airline.code || '—'}</span>
                <b style={{ fontSize: 14 }}>{airline.nameKo || '항공사'}</b>
              </span>
              <span className="code" style={{ fontSize: 16, fontWeight: 700 }}>{out.flightNo || '———'}</span>
            </div>
            <div className="r">
              <span className="big">{out.from || '———'}</span>
              <span style={{ color: 'var(--accent)', display: 'flex' }}><PlaneIcon size={26} /></span>
              <span className="big">{out.to || '———'}</span>
            </div>
            <div className="r small">
              <span>{out.date ? dotDate(out.date) : '날짜 미정'}{ret.date ? ` – ${dotDate(ret.date)}` : ''}</span>
              <span>{[out.seat ? `좌석 ${out.seat}` : '', length].filter(Boolean).join(' · ')}</span>
            </div>
          </article>

          {state.error && <div className="error" role="alert">{state.error}</div>}

          <fieldset className="section">
            <legend>항공사</legend>
            <label className="field">항공사 선택
              <select value={airlinePick} onChange={(e) => setAirlinePick(e.target.value)}>
                {KNOWN_AIRLINES.map((a) => <option key={a.code} value={a.code}>{a.nameKo} ({a.code})</option>)}
                <option value={OTHER}>다른 항공사 직접 입력</option>
              </select>
            </label>
            {airlinePick === OTHER && (
              <div className="grid2">
                <label className="field">코드 (2자리)
                  <input className="upper" value={customAirline.code} maxLength={3} placeholder="LJ" onChange={(e) => setCustomAirline({ ...customAirline, code: e.target.value.toUpperCase() })} />
                </label>
                <label className="field">이름
                  <input value={customAirline.nameKo} placeholder="진에어" onChange={(e) => setCustomAirline({ ...customAirline, nameKo: e.target.value })} />
                </label>
                <label className="field" style={{ gridColumn: 'span 2' }}>영문 이름 (선택)
                  <input value={customAirline.nameEn} placeholder="Jin Air" onChange={(e) => setCustomAirline({ ...customAirline, nameEn: e.target.value })} />
                </label>
              </div>
            )}
          </fieldset>

          <fieldset className="section">
            <legend>여행지</legend>
            {destinations.map((d, i) => (
              <div className="line" key={i}>
                <label className="field">나라
                  <input value={d.country} placeholder="일본" onChange={(e) => setDest(i, { country: e.target.value, countryCode: COUNTRY_CODES[e.target.value.trim()] ?? null })} />
                </label>
                <label className="field">도시 (선택)
                  <input value={d.city ?? ''} placeholder="도쿄" onChange={(e) => setDest(i, { city: e.target.value || null })} />
                </label>
                {destinations.length > 1 && (
                  <button type="button" className="icon-btn" aria-label={`${d.country || '이'} 여행지 삭제`} onClick={() => setDestinations((cur) => cur.filter((_, j) => j !== i))}><CloseIcon size={18} /></button>
                )}
              </div>
            ))}
            <button type="button" className="add-btn" onClick={() => setDestinations((cur) => [...cur, { country: '', city: null, countryCode: null }])}>+ 나라 추가</button>
          </fieldset>

          {legFields('outbound', '가는 편')}
          {legFields('return', '오는 편')}

          <fieldset className="section">
            <legend>여정 (선택)</legend>
            <p className="hint">머문 순서대로 도시를 적어요. 도착일과 떠난 날이 같으면 당일치기로 표시돼요.</p>
            {stops.map((s, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 12, borderBottom: '1px solid #EEF0F2' }}>
                <div className="line">
                  <label className="field">도시 {i + 1}
                    <input value={s.city} placeholder="도시 이름" onChange={(e) => setStop(i, { city: e.target.value, cityEn: null })} />
                  </label>
                  <button type="button" className="icon-btn" aria-label={`${s.city || '이'} 도시 삭제`} onClick={() => setStops((cur) => cur.filter((_, j) => j !== i))}><CloseIcon size={18} /></button>
                </div>
                <div className="grid2">
                  {destinations.filter((d) => d.country).length > 1 && (
                    <label className="field" style={{ gridColumn: 'span 2' }}>나라
                      <select
                        value={destinations.find((d) => d.countryCode && d.countryCode === s.countryCode)?.country ?? ''}
                        onChange={(e) => setStop(i, { countryCode: destinations.find((d) => d.country === e.target.value)?.countryCode ?? null })}
                      >
                        <option value="">선택 안 함</option>
                        {destinations.filter((d) => d.country && d.countryCode).map((d) => <option key={d.country} value={d.country}>{d.country}</option>)}
                      </select>
                    </label>
                  )}
                  <label className="field">도착
                    <input type="date" value={s.arrive} onChange={(e) => setStop(i, { arrive: e.target.value })} />
                  </label>
                  <label className="field">떠난 날
                    <input type="date" value={s.leave} onChange={(e) => setStop(i, { leave: e.target.value })} />
                  </label>
                </div>
                {s.arrive && s.leave && s.leave >= s.arrive && (
                  <span className="muted" style={{ fontSize: 12 }}>{s.arrive === s.leave ? '당일치기' : `${daysBetween(s.arrive, s.leave)}박`}</span>
                )}
              </div>
            ))}
            <button
              type="button"
              className="add-btn"
              onClick={() => setStops((cur) => {
                const prev = cur[cur.length - 1];
                const start = prev?.leave || out.date || '';
                return [...cur, { city: '', arrive: start, leave: '', countryCode: destinations.length === 1 ? destinations[0].countryCode : null }];
              })}
            >+ 도시 추가</button>
          </fieldset>

          <section className="section">
            <button type="button" className="toggle" aria-expanded={backOpen} onClick={() => setBackOpen((v) => !v)}>
              <span>
                <span style={{ fontSize: 15, fontWeight: 700 }}>카드 뒷면 (선택)</span>
                <span className="muted" style={{ fontSize: 12 }}>출발 터미널, 동행자, 메모</span>
              </span>
              <span className="muted" style={{ fontSize: 13 }}>{backOpen ? '접기' : '펼치기'}</span>
            </button>
            {backOpen && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="grid2">
                  <label className="field">가는 편 출발 터미널
                    <input className="upper" value={out.terminal ?? ''} placeholder="T2" maxLength={10} onChange={(e) => setLeg('outbound', 'terminal', e.target.value.toUpperCase())} />
                  </label>
                  <label className="field">오는 편 출발 터미널
                    <input className="upper" value={ret.terminal ?? ''} placeholder="T1" maxLength={10} onChange={(e) => setLeg('return', 'terminal', e.target.value.toUpperCase())} />
                  </label>
                </div>
                <label className="field">동행자
                  <input value={companions} placeholder="함께 간 사람" onChange={(e) => setCompanions(e.target.value)} />
                </label>
                <label className="field">메모
                  <textarea rows={4} value={memo} placeholder="기내식, 창밖 풍경, 지연 같은 기억" onChange={(e) => setMemo(e.target.value)} />
                </label>
              </div>
            )}
          </section>
        </div>

        <div className="savebar">
          <button type="submit" className="primary" disabled={pending}>{pending ? '저장 중…' : editing ? '고친 내용 저장' : '여행 저장'}</button>
        </div>
      </form>

      {trip && (
        <form action={deleteTrip} style={{ padding: '8px 16px 32px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input type="hidden" name="id" value={trip.id} />
          {confirmDelete ? (
            <>
              <p className="muted" style={{ margin: 0, fontSize: 13, textAlign: 'center' }}>이 여행을 지우면 되돌릴 수 없어요.</p>
              <div className="grid2">
                <button type="button" className="danger" style={{ borderColor: 'var(--line)', color: 'var(--ink)' }} onClick={() => setConfirmDelete(false)}>취소</button>
                <button type="submit" className="danger">정말 삭제</button>
              </div>
            </>
          ) : (
            <button type="button" className="danger" onClick={() => setConfirmDelete(true)}>이 여행 삭제</button>
          )}
        </form>
      )}
    </main>
  );
}
