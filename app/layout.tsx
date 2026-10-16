import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const cormorant = localFont({
  variable: '--font-cormorant',
  display: 'swap',
  src: [
    { path: './fonts/cormorant-garamond-latin-300-normal.woff2', weight: '300', style: 'normal' },
    { path: './fonts/cormorant-garamond-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/cormorant-garamond-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/cormorant-garamond-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/cormorant-garamond-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/cormorant-garamond-latin-500-italic.woff2', weight: '500', style: 'italic' },
  ],
  fallback: ['Georgia', 'Times New Roman', 'serif'],
});

const manrope = localFont({
  variable: '--font-manrope',
  display: 'swap',
  src: [{ path: './fonts/manrope-latin-wght-normal.woff2', weight: '200 800', style: 'normal' }],
  fallback: ['system-ui', 'Helvetica Neue', 'Arial', 'sans-serif'],
});

export const metadata: Metadata = {
  title: 'Maison Plume Atelier — The Art of Every Stroke',
  description:
    'A fictional European writing atelier. Explore a burgundy lacquer fountain pen component by component, from cap to converter, and watch it write.',
  openGraph: {
    title: 'Maison Plume Atelier',
    description: 'A writing instrument shaped by patience, precision, and the beauty of ink.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f5f0e6',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
