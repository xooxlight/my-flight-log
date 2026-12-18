import type React from "react";
import type { Airline } from './types';

export type Theme = {
  bg: string;
  fg: string;
  label: string;
  accent: string;
  badgeBg: string;
  badgeFg: string;
  dash: string;
  /** 연도별 막대 등 작은 면적에 쓰는 대표색 */
  seg: string;
};

const W = '#FFFFFF';
const dark = (bg: string, label: string, accent: string, badgeBg?: string, badgeFg?: string): Theme => ({
  bg,
  fg: W,
  label,
  accent,
  badgeBg: badgeBg ?? 'rgba(255,255,255,0.18)',
  badgeFg: badgeFg ?? W,
  dash: 'rgba(255,255,255,0.45)',
  seg: bg,
});
const light = (bg: string, fg: string, label: string, accent: string, badgeBg: string, badgeFg: string, dash: string, seg: string): Theme => ({
  bg, fg, label, accent, badgeBg, badgeFg, dash, seg,
});

/** 디자인 캔버스에서 정한 항공사별 고유 색 조합. 로고 대신 코드 배지를 써요. */
export const THEMES: Record<string, Theme> = {
  KE: light('#DDEFFA', '#154D9E', '#2F5F9E', '#EE1229', '#154D9E', W, 'rgba(21,77,158,0.3)', '#154D9E'),
  OZ: light('#F1EFEC', '#3D3D3D', '#625E5A', '#C8102E', '#6E6A66', W, 'rgba(0,0,0,0.22)', '#6E6A66'),
  '7C': light(W, '#1F1F1F', '#5F6368', '#F45424', '#F45424', '#1F1F1F', 'rgba(0,0,0,0.22)', '#F45424'),
  JL: light(W, '#1F1F1F', '#5F6368', '#C90000', '#C90000', W, 'rgba(0,0,0,0.22)', '#C90000'),
  TW: dark('#C42B2B', '#FDE7E7', '#C8E6A0', W, '#B02626'),
  YP: dark('#0F2557', '#C8D1E6', '#6FD0E3', '#6FD0E3', '#0F2557'),
  CI: dark('#12315F', '#C9D3E6', '#F07AAA', '#E7639A', '#12315F'),
  BR: dark('#00573A', '#CDE3D7', '#F7A21B', '#F7A21B', '#00331F'),
  CX: dark('#005D63', '#CFE5E6', '#A6D1CB'),
  UO: dark('#5F259F', '#E2D4F2', '#FF7AC6', '#E6007E', W),
  SU: dark('#02458D', '#C8D6EC', '#F58220', '#F58220', '#02295A'),
  TG: dark('#370E62', '#DCCCEB', '#F5C300', '#F5C300', '#370E62'),
};

/** 테마가 없는 항공사의 기본 카드 */
export const DEFAULT_THEME: Theme = dark('#1D4E89', '#D3DEEC', '#9CC3F0');

export const themeFor = (code: string | null | undefined): Theme =>
  (code && THEMES[code.toUpperCase()]) || DEFAULT_THEME;

/** 새 여행 추가 화면의 항공사 목록 */
export const KNOWN_AIRLINES: Airline[] = [
  { code: 'KE', nameKo: '대한항공', nameEn: 'Korean Air' },
  { code: 'OZ', nameKo: '아시아나항공', nameEn: 'Asiana Airlines' },
  { code: '7C', nameKo: '제주항공', nameEn: 'Jeju Air' },
  { code: 'TW', nameKo: '티웨이항공', nameEn: "T'way Air" },
  { code: 'YP', nameKo: '에어프레미아', nameEn: 'Air Premia' },
  { code: 'JL', nameKo: '일본항공', nameEn: 'Japan Airlines' },
  { code: 'CI', nameKo: '중화항공', nameEn: 'China Airlines' },
  { code: 'BR', nameKo: '에바항공', nameEn: 'EVA Air' },
  { code: 'CX', nameKo: '캐세이퍼시픽', nameEn: 'Cathay Pacific' },
  { code: 'UO', nameKo: '홍콩익스프레스', nameEn: 'HK Express' },
  { code: 'SU', nameKo: '아에로플로트', nameEn: 'Aeroflot' },
  { code: 'TG', nameKo: '타이항공', nameEn: 'Thai Airways' },
];

/** 카드에 테마 색을 CSS 변수로 넘겨요. */
export const themeVars = (code: string | null | undefined) => {
  const t = themeFor(code);
  return {
    '--bg': t.bg,
    '--fg': t.fg,
    '--label': t.label,
    '--accent': t.accent,
    '--badge-bg': t.badgeBg,
    '--badge-fg': t.badgeFg,
    '--dash': t.dash,
  } as React.CSSProperties;
};
