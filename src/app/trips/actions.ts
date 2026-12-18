'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { InputError, normalizeTrip } from '@/lib/normalize';
import { createClient } from '@/lib/supabase/server';

export type SaveState = { error?: string };

export async function saveTrip(_prev: SaveState, formData: FormData): Promise<SaveState> {
  let trip;
  try {
    trip = normalizeTrip(JSON.parse(String(formData.get('trip') ?? '{}')));
  } catch (e) {
    return { error: e instanceof InputError ? e.message : '입력값을 읽지 못했어요.' };
  }

  const supabase = await createClient();
  const { id, ...row } = trip;
  const { data, error } = id
    ? await supabase.from('trips').update(row).eq('id', id).select('id').single()
    : await supabase.from('trips').insert(row).select('id').single();
  if (error || !data) return { error: `저장하지 못했어요: ${error?.message ?? '알 수 없는 오류'}` };

  revalidatePath('/', 'layout');
  redirect(`/?open=${data.id}`);
}

export async function deleteTrip(formData: FormData) {
  const id = String(formData.get('id') ?? '');
  if (!id) return;
  const supabase = await createClient();
  const { error } = await supabase.from('trips').delete().eq('id', id);
  if (error) throw new Error(`삭제하지 못했어요: ${error.message}`);
  revalidatePath('/', 'layout');
  redirect('/');
}
