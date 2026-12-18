'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { setTripShare } from '@/app/trips/actions';
import { themeVars } from '@/lib/airlines';
import { airportCity } from '@/lib/airports';
import { dash, destLabel, dotDate, stopDates, stopNights, tripLength } from '@/lib/format';
import type { Flight, SharedTrip, Trip } from '@/lib/types';
import { EditIcon, FlipIcon, PlaneIcon, ShareIcon } from './Icons';

type Props = {
  n: number;
  open: boolean;
  flipped: boolean;
  onToggle: () => void;
  onFlip: () => void;
} & ({ mode: 'owner'; trip: Trip } | { mode: 'shared'; trip: SharedTrip });

/** 보딩패스 카드 한 장. owner 는 고치기·공유 버튼이 있고, shared 는 보기만 해요 (동행자·메모 없음). */
export default function TripPass(props: Props) {
  const { trip: t, n, open, flipped, onToggle, onFlip } = props;
  const [sharing, setSharing] = useState(false);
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
              {props.mode === 'owner' && (
                <>
                  <div className="back-item"><span className="lbl">동행자</span><span className="v">{props.trip.companions || '아직 기록 없음'}</span></div>
                  <div className="back-item"><span className="lbl">메모</span><span className="v">{props.trip.memo || '아직 기록 없음'}</span></div>
                </>
              )}
            </>
          )}
          <div className="perforation" />
          <div className="pass-foot">
            <span>{retNote}</span>
            <span className="code">{n}번째 여행 · {tripLength(t)}</span>
          </div>
          {props.mode === 'owner' ? (
            <>
              <div className="pass-buttons three">
                <button type="button" className="pass-btn" onClick={onFlip}><FlipIcon />{flipped ? '앞면' : '뒷면'}</button>
                <button type="button" className="pass-btn" aria-expanded={sharing} onClick={() => setSharing((v) => !v)}><ShareIcon />공유</button>
                <Link href={`/trips/${t.id}/edit`} className="pass-btn"><EditIcon />고치기</Link>
              </div>
              {sharing && <SharePanel id={t.id} initialToken={props.trip.share_token ?? null} />}
            </>
          ) : (
            <div className="pass-buttons one">
              <button type="button" className="pass-btn" onClick={onFlip}><FlipIcon />{flipped ? '앞면 보기' : '뒷면 보기'}</button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function SharePanel({ id, initialToken }: { id: string; initialToken: string | null }) {
  const [token, setToken] = useState(initialToken);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();
  const url = token ? `${window.location.origin}/s/${token}` : '';

  const change = (on: boolean) =>
    startTransition(async () => {
      setError(null);
      setCopied(false);
      const r = await setTripShare(id, on);
      if (r.error) setError(r.error);
      else setToken(r.token);
    });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setError('복사하지 못했어요. 주소를 길게 눌러 복사해 주세요.');
    }
  };

  const send = async () => {
    try {
      await navigator.share({ url });
    } catch {
      // 사용자가 공유 창을 닫은 경우예요.
    }
  };

  return (
    <div className="share">
      {token ? (
        <>
          <p>이 주소를 아는 사람은 로그인 없이 이 티켓만 볼 수 있어요. 동행자와 메모는 보이지 않아요.</p>
          <input className="share-url" readOnly value={url} aria-label="공유 주소" onFocus={(e) => e.currentTarget.select()} />
          <div className="pass-buttons">
            {typeof navigator !== 'undefined' && 'share' in navigator ? (
              <button type="button" className="pass-btn" onClick={send}>보내기</button>
            ) : null}
            <button type="button" className="pass-btn" onClick={copy}>{copied ? '복사했어요' : '주소 복사'}</button>
            <button type="button" className="pass-btn" disabled={pending} onClick={() => change(false)}>공유 끄기</button>
          </div>
        </>
      ) : (
        <>
          <p>공유 링크를 만들면 그 주소를 아는 사람이 로그인 없이 이 티켓만 볼 수 있어요. 동행자와 메모는 보이지 않고, 언제든 끌 수 있어요.</p>
          <button type="button" className="pass-btn" disabled={pending} onClick={() => change(true)}>{pending ? '만드는 중…' : '공유 링크 만들기'}</button>
        </>
      )}
      {error && <p className="share-error" role="alert">{error}</p>}
    </div>
  );
}
