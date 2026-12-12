import type { Metadata } from 'next';
import { company, site } from '@/lib/site';
import './globals.css';

const ogImageUrl = new URL('/images/nailsuay-hero.webp', site.ogImageHost).toString();

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  alternates: { canonical: site.url },
  openGraph: {
    title: site.title,
    description: site.description,
    url: site.url,
    siteName: company.thaiName,
    locale: 'th_TH',
    type: 'website',
    images: [{ url: ogImageUrl, width: 1536, height: 1024, alt: 'ช่างทำเล็บกำลังทำงานที่โต๊ะอุปกรณ์ทำเล็บ' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
    images: [ogImageUrl],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
