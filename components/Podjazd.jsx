import WzorKostki, { BRUDNA, CZYSTA } from './WzorKostki';

// Tło hero: podjazd widziany z góry, w trakcie mycia. Kolejne pasy są już czyste, a myjka kończy jeden z nich.
// To rysunek, a nie zdjęcie realizacji. Tekst zawsze leży na czystej części.

// Pas: y = środek, koniec = dokąd jest czysto. Pas z `poczatek` myje się na oczach klienta.
const TELEFON = { grubosc: 58, pasy: [{ y: -145, koniec: 88 }, { y: -87, koniec: 58, poczatek: 14 }, { y: -29, koniec: 10 }] };
const KOMPUTER = {
    grubosc: 104,
    pasy: [
        { y: 52, koniec: 110 }, { y: 156, koniec: 92 }, { y: 260, koniec: 79, poczatek: 62 },
        ...[64, 61, 65, 62, 64, 61].map((koniec, i) => ({ y: 364 + i * 104, koniec })),
    ],
};

function Pasy({ grubosc, pasy }) {
    return pasy.map(({ y, koniec, poczatek }) => (
        <g key={y} stroke="url(#kostka-czysta)" strokeWidth={grubosc + 1} strokeLinecap="round">
            <line x1="-10%" x2={`${poczatek ?? koniec}%`} y1={y} y2={y} />
            {poczatek && <line x1={`${poczatek}%`} x2={`${koniec}%`} y1={y} y2={y} pathLength="1" strokeDasharray="1" className="animate-pas" />}
        </g>
    ));
}

// Myjka tarczowa z góry: tarcza, uchwyt i wąż
function Myjka({ grubosc, pasy }) {
    const { y, koniec, poczatek } = pasy.find((pas) => pas.poczatek);
    const r = grubosc / 2;
    return (
        <svg x={`${koniec}%`} y={y} overflow="visible">
            <g className="animate-myjka" style={{ '--droga': `-${koniec - poczatek}vw` }} fill="none" strokeLinecap="round">
                <path d={`M${r * 1.9} 0C${r * 4} 0 ${r * 3} ${r * 3} ${r * 6} ${r * 2.4}S${r * 12} ${r * 5} ${r * 26} ${r * 3}`} stroke="#1d2f39" strokeWidth={r * 0.15} />
                <path d={`M0 ${-r * 0.32}L${r * 1.9} 0L0 ${r * 0.32}`} stroke="#1d2f39" strokeWidth={r * 0.17} strokeLinejoin="round" />
                <circle r={r * 1.08} stroke="#bfe0fb" strokeWidth={r * 0.12} strokeDasharray={`${r * 0.05} ${r * 0.3}`} />
                <circle r={r * 0.92} fill="#6ea30b" />
                <circle r={r * 0.7} stroke="#578406" strokeWidth={r * 0.09} />
                <path d={`M0 ${-r * 0.32}L${r * 0.9} ${-r * 0.17}M0 ${r * 0.32}L${r * 0.9} ${r * 0.17}`} stroke="#1d2f39" strokeWidth={r * 0.17} />
                <circle r={r * 0.4} fill="#1d2f39" />
                <circle r={r * 0.15} fill="#eef2f2" />
            </g>
        </svg>
    );
}

export default function Podjazd() {
    return (
        <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
            <defs>
                <WzorKostki id="kostka-czysta" kolory={CZYSTA} />
                <WzorKostki id="kostka-brudna" kolory={BRUDNA} />
            </defs>
            <rect width="100%" height="100%" fill="url(#kostka-czysta)" />

            {/* Telefon i tablet: pasy pod tekstem, liczone od dołu */}
            <svg y="100%" overflow="visible" className="lg:hidden">
                {/* Czysta kostka jeszcze raz, żeby wzór zgadzał się z pasami (współrzędne liczone od dołu) */}
                <rect y="-2000" width="100%" height="2000" fill="url(#kostka-czysta)" />
                <rect y="-174" width="100%" height="174" fill="url(#kostka-brudna)" />
                <Pasy {...TELEFON} />
                <Myjka {...TELEFON} />
            </svg>

            {/* Komputer: pasy na całej wysokości, brudna część po prawej */}
            <svg overflow="visible" className="hidden lg:block">
                <rect width="100%" height="100%" fill="url(#kostka-brudna)" />
                <Pasy {...KOMPUTER} />
                <Myjka {...KOMPUTER} />
            </svg>
        </svg>
    );
}
