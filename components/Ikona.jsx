// Proste ikony strony. Są ozdobą obok tekstu, dlatego czytniki ekranu je pomijają.

const SCIEZKI = {
    telefon: 'M3.75 5.25c0 8.28 6.72 15 15 15h1.5v-4.1l-4.4-1.65-1.6 2.1a12.2 12.2 0 01-6.85-6.85l2.1-1.6L7.85 3.75H3.75z',
    koperta: 'M3.75 6h16.5v12H3.75zM4 6.5l8 6 8-6',
    ptaszek: 'M5 13l4 4L19 7',
    strzalka: 'M19 9l-7 7-7-7',
    zamknij: 'M6 18L18 6M6 6l12 12',
    menu: 'M4 6h16M4 12h16M4 18h16',
};

export default function Ikona({ nazwa, className = 'w-5 h-5', grubosc = 2 }) {
    return (
        <svg className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={grubosc} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path d={SCIEZKI[nazwa]} />
        </svg>
    );
}
