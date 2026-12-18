// flights.json 을 Supabase SQL Editor 에 붙여 넣을 INSERT 문으로 바꿔요.
// 사용법: node scripts/make-seed.mjs <flights.json 경로> [출력 경로]
// 여행 데이터는 개인 정보라 저장소에 올리지 않아요. 결과 파일도 커밋하지 마세요.
import { readFileSync, writeFileSync } from 'node:fs';

const [input, output = 'seed.sql'] = process.argv.slice(2);
if (!input) {
  console.error('사용법: node scripts/make-seed.mjs <flights.json> [seed.sql]');
  process.exit(1);
}

const { trips } = JSON.parse(readFileSync(input, 'utf8'));

// $mfl$ … $mfl$ 달러 인용으로 따옴표 걱정 없이 넣어요.
const q = (v) => (v === null || v === undefined || v === '' ? 'null' : `$mfl$${String(v)}$mfl$`);
const j = (v) => `$mfl$${JSON.stringify(v ?? [])}$mfl$::jsonb`;

const rows = trips.map((t) => {
  const notes = [t.note, t.aircraftTypeNote].filter(Boolean).join('\n');
  return `  (${q(t.startDate)}, ${q(t.endDate)}, ${j(t.airline)}, ${j(t.destinations)}, ${j(t.flights)}, ${j(t.stops ?? [])}, ${q(t.companions)}, ${q(t.memo)}, ${q(notes)})`;
});

const sql = `-- MyFlightLog 첫 데이터 (${trips.length}개 여행)
-- 먼저 Authentication 에서 내 계정을 만든 뒤 실행하세요. 가장 먼저 만든 계정의 여행으로 저장돼요.
insert into public.trips (start_date, end_date, airline, destinations, flights, stops, companions, memo, source_notes, owner_id)
select v.start_date::date, v.end_date::date, v.airline, v.destinations, v.flights, v.stops, v.companions, v.memo, v.source_notes,
       (select id from auth.users order by created_at limit 1)
from (values
${rows.join(',\n')}
) as v(start_date, end_date, airline, destinations, flights, stops, companions, memo, source_notes);
`;

writeFileSync(output, sql);
console.log(`${trips.length}개 여행을 ${output} 에 썼어요.`);
