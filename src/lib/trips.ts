import 'server-only';
import { createClient } from './supabase/server';
import type { PublicTrip, SharedTrip, Trip } from './types';

const COLUMNS = 'id, start_date, end_date, airline, destinations, flights, stops, companions, memo, share_token';

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function listTrips(): Promise<Trip[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('trips')
    .select(COLUMNS)
    .order('start_date', { ascending: true });
  if (error) throw new Error(`여행 목록을 불러오지 못했어요: ${error.message}`);
  return (data ?? []) as Trip[];
}

export async function getTrip(id: string): Promise<Trip | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from('trips').select(COLUMNS).eq('id', id).maybeSingle();
  if (error) throw new Error(`여행을 불러오지 못했어요: ${error.message}`);
  return (data as Trip | null) ?? null;
}

/** 공유 링크로 여행 하나를 불러와요. 로그인하지 않아도 돼요. */
export async function getSharedTrip(token: string): Promise<SharedTrip | null> {
  if (!UUID.test(token)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_shared_trip', { token }).maybeSingle();
  if (error) throw new Error(`공유된 여행을 불러오지 못했어요: ${error.message}`);
  if (!data) return null;
  const row = data as Omit<SharedTrip, 'id'>;
  return { ...row, id: token, trip_number: Number(row.trip_number) };
}

/** 내 전체 기록 공유 링크 토큰. 공유하지 않으면 null 이에요. */
export async function getSiteShareToken(): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from('share_links').select('token').maybeSingle();
  if (error) throw new Error(`공유 설정을 불러오지 못했어요: ${error.message}`);
  return (data?.token as string | undefined) ?? null;
}

/** 전체 기록 공유 링크로 여행 목록을 불러와요. 링크가 틀렸거나 꺼졌으면 null 이에요. */
export async function getSharedLog(token: string): Promise<PublicTrip[] | null> {
  if (!UUID.test(token)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_shared_log', { token });
  if (error) throw new Error(`공유된 기록을 불러오지 못했어요: ${error.message}`);
  const rows = (data ?? []) as PublicTrip[];
  return rows.length ? rows : null;
}
