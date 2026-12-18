'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { InputError, normalizeTrip } from '@/lib/normalize';
import { createClient } from '@/lib/supabase/server';
import { UUID } from '@/lib/trips';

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

export type ShareResult = { token: string | null; error?: string };

/** 여행의 공유 링크를 켜거나 꺼요. 끄면 예전 링크는 더 이상 열리지 않아요. */
export async function setTripShare(id: string, on: boolean): Promise<ShareResult> {
  if (!UUID.test(id)) return { token: null, error: '여행을 찾지 못했어요.' };
  const supabase = await createClient();
  const token = on ? crypto.randomUUID() : null;
  const { data, error } = await supabase.from('trips').update({ share_token: token }).eq('id', id).select('share_token').single();
  if (error || !data) return { token: null, error: `공유 설정을 바꾸지 못했어요: ${error?.message ?? '알 수 없는 오류'}` };
  revalidatePath('/', 'layout');
  return { token: data.share_token as string | null };
}

/** 전체 여행 기록 공유 링크를 켜거나 꺼요. 켤 때마다 새 주소가 생겨요. */
export async function setSiteShare(on: boolean): Promise<ShareResult> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const ownerId = claims?.claims?.sub;
  if (!ownerId) return { token: null, error: '다시 로그인해 주세요.' };

  if (!on) {
    const { error } = await supabase.from('share_links').delete().eq('owner_id', ownerId);
    if (error) return { token: null, error: `공유를 끄지 못했어요: ${error.message}` };
    revalidatePath('/', 'layout');
    return { token: null };
  }
  const token = crypto.randomUUID();
  const { error } = await supabase.from('share_links').upsert({ owner_id: ownerId, token }, { onConflict: 'owner_id' });
  if (error) return { token: null, error: `공유 링크를 만들지 못했어요: ${error.message}` };
  revalidatePath('/', 'layout');
  return { token };
}
