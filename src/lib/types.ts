export type Airline = { code: string; nameKo: string; nameEn: string };

export type Destination = { country: string; city: string | null; countryCode: string | null };

export type Flight = {
  direction: 'outbound' | 'return';
  date: string;
  flightNo: string | null;
  from: string;
  to: string;
  departureTime: string | null;
  arrivalTime: string | null;
  seat: string | null;
  cabinClass: string | null;
  aircraftType: string | null;
  terminal: string | null;
  delayNote?: string | null;
};

export type Stop = {
  city: string;
  cityEn?: string | null;
  countryCode?: string | null;
  arrive: string;
  leave: string;
  nights: number;
  dayTrip: boolean;
  dayTripFrom: string | null;
  note?: string | null;
};

export type Trip = {
  id: string;
  start_date: string;
  end_date: string;
  airline: Airline;
  destinations: Destination[];
  flights: Flight[];
  stops: Stop[];
  companions: string | null;
  memo: string | null;
  /** 공유 링크 토큰. 없으면 공유하지 않는 여행이에요. */
  share_token?: string | null;
};

/** 공유 화면에 보내는 여행 (동행자와 메모는 빠져요) */
export type PublicTrip = Omit<Trip, 'companions' | 'memo' | 'share_token'>;
export type SharedTrip = PublicTrip & { trip_number: number };

/** 폼에서 서버로 보내는 모양 (id 없으면 새 여행) */
export type TripInput = Omit<Trip, 'id' | 'share_token'> & { id?: string };
