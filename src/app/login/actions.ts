'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type LoginState = { error?: string };

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) return { error: '이메일과 비밀번호를 적어 주세요.' };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === 'email_not_confirmed') {
      return { error: '이메일 확인이 안 된 계정이에요. Supabase > Authentication > Users 에서 계정을 확인(Confirm) 처리해 주세요.' };
    }
    if (error.code === 'invalid_credentials') {
      return { error: '이메일이나 비밀번호가 맞지 않아요.' };
    }
    return { error: `로그인하지 못했어요: ${error.message}` };
  }
  redirect('/');
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
