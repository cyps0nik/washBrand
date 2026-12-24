// Przykleja jednoliterowe słowa (w, i, z, o…) do następnego, żeby nie zostawały same na końcu wiersza
export const bezSierotek = (tekst) => tekst.replace(/(?<=^|[\s(])([aiouwz])\s+/gi, '$1\u00a0');

// Odmiana po liczbie: odmien(5, 'produkt', 'produkty', 'produktów') → 'produktów'
const zasady = new Intl.PluralRules('pl');
export const odmien = (ile, jeden, kilka, wiele) => ({ one: jeden, few: kilka }[zasady.select(ile)] ?? wiele);
