"use client";

import { useDaneStrony } from '../lib/daneStrony';
import { cenaUslugi } from '../lib/cena';

// Cena usługi z panelu. Worker wpisuje ją już w HTML (po atrybucie data-cena),
// dlatego tekst z serwera może się różnić od domyślnego – stąd suppressHydrationWarning.
export default function CenaUslugi({ id }) {
    const { stawki } = useDaneStrony();
    return (
        <span data-cena={id} suppressHydrationWarning>
            {cenaUslugi(id, stawki[id])}
        </span>
    );
}
