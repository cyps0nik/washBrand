import { widocznosc } from './data/content.js';
import { uslugiZPodstrona } from './lib/podstronyUslug.js';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Strona budowana do statycznych plików w folderze out/ (hosting: Cloudflare Workers Static Assets).
  // Formularze i panel (/admin) obsługuje worker/index.js.
  output: 'export',
  // Przy eksporcie nie ma serwera do zmniejszania zdjęć, więc wrzucaj już zmniejszone pliki.
  // Zdjęcia dodawane w panelu zmniejsza przeglądarka przed wysłaniem (lib/zdjecia.js).
  images: { unoptimized: true },
  // Podstrony z własnym rozszerzeniem (np. page.wspolpraca.jsx) powstają tylko, gdy są włączone
  // w `widocznosc` w content.js. Wyłączone dają prawdziwe 404, a ich dane nie trafiają do builda.
  pageExtensions: [
    'jsx',
    'js',
    ...['wspolpraca'].filter((nazwa) => widocznosc[nazwa]).map((nazwa) => `${nazwa}.jsx`),
    // Eksport nie przyjmuje trasy dynamicznej bez żadnej strony, więc bez podstron usług jej nie budujemy
    ...(uslugiZPodstrona.length > 0 ? ['uslugi.jsx'] : []),
  ],
};

export default nextConfig;
