// Wzór kostki brukowej ułożonej w jodełkę (SVG <pattern>), używany w hero i przy usłudze mycia kostki.

export const CZYSTA = { fuga: '#e2e8e8', tony: ['#eef2f2', '#ebf0f0', '#f2f5f5'] };
export const BRUDNA = { fuga: '#4c5a35', tony: ['#7b806c', '#6d735f', '#888b79'] };

const POLA = 8; // powtarzany kwadrat ma 8×8 pól, a każda kostka zajmuje 2 pola
const FUGA = 0.09;

// Kostki o tym samym odcieniu trafiają do jednej ścieżki, żeby kod strony był krótki
const sciezki = ['', '', ''];
const kostka = (x, y, szer, wys) => `M${+(x + FUGA).toFixed(2)} ${+(y + FUGA).toFixed(2)}h${szer - 2 * FUGA}v${wys - 2 * FUGA}h${2 * FUGA - szer}z`;
for (let y = 0; y < POLA; y++) {
    for (let x = 0; x < POLA; x++) {
        const miejsce = (x - y + POLA) % 4;
        const ton = (x * 5 + y * 3 + ((x * y) % 7)) % 3;
        if (miejsce === 0) {
            sciezki[ton] += kostka(x, y, 2, 1);
            if (x === POLA - 1) sciezki[ton] += kostka(-1, y, 2, 1);
        }
        if (miejsce === 3) {
            sciezki[ton] += kostka(x, y, 1, 2);
            if (y === POLA - 1) sciezki[ton] += kostka(x, -1, 1, 2);
        }
    }
}

export default function WzorKostki({ id, kolory, pole = 22 }) {
    return (
        <pattern id={id} width={POLA} height={POLA} patternUnits="userSpaceOnUse" patternTransform={`rotate(45) scale(${pole})`}>
            <rect width={POLA} height={POLA} fill={kolory.fuga} />
            {sciezki.map((sciezka, i) => <path key={i} d={sciezka} fill={kolory.tony[i]} />)}
        </pattern>
    );
}
