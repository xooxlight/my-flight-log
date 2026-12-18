import { signOut } from '@/app/login/actions';

/** 데이터를 못 불러왔을 때 원인을 그대로 보여 줘요. */
export default function LoadError({ message }: { message: string }) {
  return (
    <main className="shell">
      <div className="center">
        <div className="login">
          <h1>여행을 불러오지 못했어요</h1>
          <div className="error" role="alert" style={{ overflowWrap: 'anywhere' }}>{message}</div>
          <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
            &quot;permission denied&quot; 가 보이면 Supabase SQL Editor 에서 supabase/schema.sql 을 다시 실행해 주세요.
          </p>
          <form action={signOut}><button type="submit" className="textbtn">로그아웃</button></form>
        </div>
      </div>
    </main>
  );
}
