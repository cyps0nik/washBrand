// Przykleja jednoliterowe słowa (w, i, z, o…) do następnego, żeby nie zostawały same na końcu wiersza
export const bezSierotek = (tekst) => tekst.replace(/(?<=^|[\s(])([aiouwz])\s+/gi, '$1\u00a0');
