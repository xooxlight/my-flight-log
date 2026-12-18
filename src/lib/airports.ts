/** 카드에 공항 코드 위에 작게 쓰는 도시 이름. 없는 공항은 코드만 보여요. */
const AIRPORT_CITY: Record<string, string> = {
  ICN: '서울 / 인천',
  GMP: '서울 / 김포',
  NRT: '도쿄 / 나리타',
  HND: '도쿄 / 하네다',
  HKG: '홍콩',
  TPE: '타이베이 / 타오위안',
  TSA: '타이베이 / 쑹산',
  KHH: '가오슝',
  TAO: '칭다오',
  PVG: '상하이 / 푸둥',
  SHA: '상하이 / 훙차오',
  VVO: '블라디보스토크',
  BKK: '방콕 / 수완나품',
  DMK: '방콕 / 돈므앙',
  LHR: '런던 / 히스로',
  CDG: '파리 / 샤를드골',
  VIE: '빈',
  MFM: '마카오',
};

export const airportCity = (code: string | null | undefined) =>
  (code && AIRPORT_CITY[code.toUpperCase()]) || '';
