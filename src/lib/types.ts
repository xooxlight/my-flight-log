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
};

/** 폼에서 서버로 보내는 모양 (id 없으면 새 여행) */
export type TripInput = Omit<Trip, 'id'> & { id?: string };
