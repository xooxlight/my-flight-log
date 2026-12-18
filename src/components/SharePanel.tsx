'use client';

import { useState, useTransition } from 'react';
import type { ShareResult } from '@/app/trips/actions';

type Props = {
  /** 공유 주소 앞부분: 티켓 하나는 /s, 전체 기록은 /share */
  path: '/s' | '/share';
  initialToken: string | null;
  change: (on: boolean) => Promise<ShareResult>;
  offText: string;
  onText: string;
};

/** 공유 링크 만들기 · 복사 · 보내기 · 끄기 */
export default function SharePanel({ path, initialToken, change, offText, onText }: Props) {
  const [token, setToken] = useState(initialToken);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();
  const url = token ? `${window.location.origin}${path}/${token}` : '';
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;

  const toggle = (on: boolean) =>
    startTransition(async () => {
      setError(null);
      setCopied(false);
      const r = await change(on);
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
          <p>{onText}</p>
          <input className="share-url" readOnly value={url} aria-label="공유 주소" onFocus={(e) => e.currentTarget.select()} />
          <div className="pass-buttons">
            {canShare && <button type="button" className="pass-btn" onClick={send}>보내기</button>}
            <button type="button" className="pass-btn" onClick={copy}>{copied ? '복사했어요' : '주소 복사'}</button>
            <button type="button" className="pass-btn" disabled={pending} onClick={() => toggle(false)}>공유 끄기</button>
          </div>
        </>
      ) : (
        <>
          <p>{offText}</p>
          <button type="button" className="pass-btn" disabled={pending} onClick={() => toggle(true)}>{pending ? '만드는 중…' : '공유 링크 만들기'}</button>
        </>
      )}
      {error && <p className="share-error" role="alert">{error}</p>}
    </div>
  );
}
