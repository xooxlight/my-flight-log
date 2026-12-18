import type { Metadata, Viewport } from 'next';
import { Noto_Sans_KR, Space_Grotesk } from 'next/font/google';
import './globals.css';

const noto = Noto_Sans_KR({ weight: ['400', '500', '700'], subsets: ['latin'], variable: '--font-body', display: 'swap' });
const grotesk = Space_Grotesk({ weight: ['500', '700'], subsets: ['latin'], variable: '--font-code', display: 'swap' });

export const metadata: Metadata = {
  title: 'MyFlightLog',
  description: '보딩패스로 모아 보는 내 여행 기록',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#ECEEF1', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${noto.variable} ${grotesk.variable}`}>
      <body>{children}</body>
    </html>
  );
}
