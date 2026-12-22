import WzorKostki, { BRUDNA, CZYSTA } from './WzorKostki';

// Rysunek mytej powierzchni przy usłudze: po lewej czysto, po prawej jeszcze nie.
// Klucz = id usługi z content.js. Usługa bez własnego rysunku dostaje kostkę.

const SZER = 240;
const WYS = 160;

// Granica mycia: dwa pasy zakończone półkolem, tak jak w hero
const r = WYS / 4;
const BRUD = `M${SZER} 0H128A${r} ${r} 0 0 1 128 ${2 * r}H92A${r} ${r} 0 0 1 92 ${WYS}H${SZER}z`;

// Odpryski kamienia w lastryku: [x, y, wielkość, kolor]
const KOLORY_LASTRYKA = ['#8d8478', '#f7f5f0', '#5d6b72', '#b08263'];
const ODPRYSKI = Array.from({ length: 90 }, (_, i) => [(i * 67) % SZER, (i * 41 + ((i * i) % 13) * 5) % WYS, 2 + ((i * 7) % 5), KOLORY_LASTRYKA[i % 4]]);

function Kostka() {
    return (
        <>
            <defs>
                <WzorKostki id="probka-czysta" kolory={{ ...CZYSTA, fuga: '#c9d1d1' }} pole={17} />
                <WzorKostki id="probka-brudna" kolory={BRUDNA} pole={17} />
            </defs>
            <rect width={SZER} height={WYS} fill="url(#probka-czysta)" />
            <path d={BRUD} fill="url(#probka-brudna)" />
        </>
    );
}

// Tynk z oknami i zielonym nalotem
function Elewacja() {
    return (
        <>
            <rect width={SZER} height={WYS} fill="#f1e7cf" />
            <path d={BRUD} fill="#a9a783" />
            {/* Glony przy ziemi i zacieki pod parapetem */}
            <path d="M136 160v-18c9-12 17-3 25-9s14-15 24-7 15 1 24-6 18-9 31 2v38z" fill="#6f7a45" opacity="0.6" />
            <path d="M150 104h7l-2 24h-3zM171 104h9l-3 14h-3zM196 104h8l-2 30h-3zM226 0h9l-3 44h-3zM132 0h7l-2 20h-3z" fill="#6f7a45" opacity="0.45" />
            {[24, 148].map((x) => (
                <g key={x}>
                    <rect x={x} y="42" width="68" height="56" fill="#ffffff" />
                    <path d={`M${x + 6} 48h25v44h-25zM${x + 37} 48h25v44h-25z`} fill={x > 100 ? '#6f8791' : '#a9d2ee'} />
                    <path d={`M${x - 6} 101h80`} stroke={x > 100 ? '#77756a' : '#b9b3a3'} strokeWidth="7" />
                </g>
            ))}
        </>
    );
}

// Panele fotowoltaiczne: ogniwa, ramki i warstwa kurzu
const PANELE = [0, 80, 160].flatMap((x) => [0, 80].map((y) => [x + 4, y + 4]));
const LINIE_OGNIW = PANELE.map(([x, y]) => `M${x + 24} ${y}v72M${x + 48} ${y}v72M${x} ${y + 24}h72M${x} ${y + 48}h72`).join('');

function Panele() {
    return (
        <>
            <rect width={SZER} height={WYS} fill="#dfe6ea" />
            <path d={PANELE.map(([x, y]) => `M${x} ${y}h72v72h-72z`).join('')} fill="#123a63" />
            <path d="M0 0h70L0 110z" fill="#ffffff" opacity="0.14" />
            <path d={LINIE_OGNIW} stroke="#7fa3c4" strokeWidth="0.8" opacity="0.7" />
            <path d={BRUD} fill="#a3957a" opacity="0.66" />
        </>
    );
}

// Lastryko, czyli posadzka z klatek schodowych
function Lastryko() {
    return (
        <>
            <rect width={SZER} height={WYS} fill="#d9d4ca" />
            {KOLORY_LASTRYKA.map((kolor) => (
                <path key={kolor} fill={kolor} d={ODPRYSKI.filter((o) => o[3] === kolor).map(([x, y, w]) => `M${x} ${y}l${w} ${-w / 2} ${w / 2} ${w}-${w} ${w / 2}z`).join('')} />
            ))}
            <path d={`M80 0v${WYS}M160 0v${WYS}M0 80h${SZER}`} stroke="#a79f92" strokeWidth="2" />
            <path d={BRUD} fill="#5f5a4c" opacity="0.62" />
        </>
    );
}

const RYSUNKI = { kostka: Kostka, elewacja: Elewacja, panele: Panele, wspolnoty: Lastryko };

export default function Powierzchnia({ id, className }) {
    const Rysunek = RYSUNKI[id] ?? Kostka;
    return (
        <svg viewBox={`0 0 ${SZER} ${WYS}`} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
            <Rysunek />
        </svg>
    );
}
