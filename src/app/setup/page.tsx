export default function Setup() {
  return (
    <main className="shell">
      <div className="center">
        <div className="login">
          <h1>설정이 필요해요</h1>
          <p className="muted" style={{ margin: 0, lineHeight: 1.6 }}>
            Supabase 주소와 키가 아직 없어요. <code>NEXT_PUBLIC_SUPABASE_URL</code> 과{' '}
            <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> 를 환경 변수에 넣은 뒤 다시 배포해 주세요. 자세한 순서는 저장소의 README 에 있어요.
          </p>
        </div>
      </div>
    </main>
  );
}
