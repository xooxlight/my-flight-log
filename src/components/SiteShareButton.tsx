'use client';

import { useEffect, useState } from 'react';
import { setSiteShare } from '@/app/trips/actions';
import { CloseIcon, ShareIcon } from './Icons';
import SharePanel from './SharePanel';

/** 머리글의 공유 버튼: 전체 여행 기록을 로그인 없이 볼 수 있는 링크를 켜고 꺼요. */
export default function SiteShareButton({ initialToken }: { initialToken: string | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button type="button" className={`round${initialToken ? ' on' : ''}`} aria-label="내 여행 기록 공유" onClick={() => setOpen(true)}>
        <ShareIcon size={20} />
      </button>
      {open && (
        <div className="dialog-wrap">
          <button type="button" className="scrim" aria-label="닫기" onClick={() => setOpen(false)} />
          <div role="dialog" aria-modal="true" aria-label="내 여행 기록 공유" className="dialog site-share">
            <div className="dialog-head">
              <h2>내 여행 기록 공유</h2>
              <button type="button" className="round ghost" aria-label="닫기" onClick={() => setOpen(false)} autoFocus><CloseIcon /></button>
            </div>
            <SharePanel
              path="/share"
              initialToken={initialToken}
              change={setSiteShare}
              offText="공유 링크를 만들면 그 주소를 아는 사람이 로그인 없이 모든 여행 카드를 볼 수 있어요. 추가나 고치기는 할 수 없고, 동행자와 메모는 보이지 않아요. 언제든 끌 수 있고, 끄면 예전 주소는 열리지 않아요."
              onText="이 주소를 아는 사람은 로그인 없이 모든 여행 카드를 볼 수 있어요. 동행자와 메모는 보이지 않아요. 공유를 끄면 이 주소는 열리지 않고, 다시 켜면 새 주소가 생겨요."
            />
          </div>
        </div>
      )}
    </>
  );
}
