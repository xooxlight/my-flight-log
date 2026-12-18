'use client';

import { useState } from 'react';
import type { SharedTrip } from '@/lib/types';
import TripPass from './TripPass';

/** 공유 링크로 연 티켓. 처음부터 펼쳐 보여 주고, 뒷면만 뒤집을 수 있어요. */
export default function SharedPass({ trip }: { trip: SharedTrip }) {
  const [open, setOpen] = useState(true);
  const [flipped, setFlipped] = useState(false);
  return (
    <TripPass
      mode="shared"
      trip={trip}
      n={trip.trip_number}
      open={open}
      flipped={flipped}
      onToggle={() => setOpen((v) => !v)}
      onFlip={() => setFlipped((v) => !v)}
    />
  );
}
