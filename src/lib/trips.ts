import 'server-only';
import { createClient } from './supabase/server';
import type { Trip } from './types';

const COLUMNS = 'id, start_date, end_date, airline, destinations, flights, stops, companions, memo';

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
