import { analityka, firma, seo } from '../data/content';
import { adresStrony } from '../lib/adresStrony';
import { Rubik } from 'next/font/google';
import Script from 'next/script';
import './globals.css';

// Czcionka z polskimi znakami (latin-ext), wczytywana lokalnie przez Next.js – bez skoków układu
const rubik = Rubik({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-rubik',
});

export const metadata = {
  metadataBase: new URL(adresStrony),
  title: {
    default: seo.tytul,
    template: `%s | ${firma.nazwa}`, // podstrony: „Polityka prywatności | Eco-Power"
  },
  description: seo.opis,
  applicationName: firma.nazwa,
  openGraph: {
    type: 'website',
    locale: 'pl_PL',
    siteName: firma.nazwa,
    title: seo.tytul,
    description: seo.opis,
    images: [{ url: seo.obrazek, alt: seo.tytul }],
  },
  twitter: { card: 'summary_large_image' },
    icons: {
        icon: [
            { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
            { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
        ],
        shortcut: '/favicon.ico',
        apple: '/apple-touch-icon.png',
    },
    manifest: '/site.webmanifest',
};

export default function RootLayout({ children }) {
  return (
      <html lang="pl" className={`${rubik.variable} scroll-smooth scroll-pt-20`} data-scroll-behavior="smooth">
      <body className="font-sans bg-white text-grafit antialiased flex flex-col min-h-screen">
      {children}
      {/* Skrypt ręczny tylko z tokenem; przy automatycznej konfiguracji Cloudflare wstawia go sam */}
      {analityka.wlaczona && analityka.token && (
        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={JSON.stringify({ token: analityka.token })}
        />
      )}
      </body>
      </html>
  );
}