'use client';

import { useActionState } from 'react';
import { signIn, type LoginState } from './actions';

export default function Login() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  return (
    <main className="shell">
      <div className="center">
        <form action={action} className="login">
          <h1>MyFlightLog</h1>
          <p className="muted" style={{ margin: '0 0 8px', fontSize: 14 }}>내 여행 기록을 보려면 로그인하세요.</p>
          {state.error && <div className="error" role="alert">{state.error}</div>}
          <label className="field">이메일<input type="email" name="email" autoComplete="email" required /></label>
          <label className="field">비밀번호<input type="password" name="password" autoComplete="current-password" required /></label>
          <button type="submit" className="primary" disabled={pending}>{pending ? '로그인 중…' : '로그인'}</button>
        </form>
      </div>
    </main>
  );
}
