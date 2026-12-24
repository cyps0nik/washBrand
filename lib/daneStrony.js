"use client";

// Dane z panelu (produkty, galeria, stawki za m²) dla komponentów strony.
// Worker dokleja je do HTML w <script id="dane-strony">, więc zwykle są od razu.
// Gdy ich tam nie ma (np. podstrona polityki, `npm run dev`), pobieramy je z /api/strona.

import { useSyncExternalStore } from 'react';
import { stawki } from '../data/content.js';

const DOMYSLNE = { produkty: [], galeria: [], stawki, gotowe: false, blad: false };

let dane = null;
let pobieranie = false;
const sluchacze = new Set();

const ustaw = (nowe) => {
    dane = { ...DOMYSLNE, ...nowe, gotowe: true };
    sluchacze.forEach((powiadom) => powiadom());
};

function odczytaj() {
    if (dane) return dane;
    const wHtml = document.getElementById('dane-strony');
    if (!wHtml) return DOMYSLNE;
    dane = { ...DOMYSLNE, ...JSON.parse(wHtml.textContent), gotowe: true };
    return dane;
}

function subskrybuj(powiadom) {
    sluchacze.add(powiadom);
    if (!odczytaj().gotowe && !pobieranie) {
        pobieranie = true;
        fetch('/api/strona')
            .then((odp) => (odp.ok ? odp.json() : Promise.reject(new Error(`HTTP ${odp.status}`))))
            .then(ustaw)
            .catch(() => ustaw({ blad: true }));
    }
    return () => sluchacze.delete(powiadom);
}

export const useDaneStrony = () => useSyncExternalStore(subskrybuj, odczytaj, () => DOMYSLNE);

export const adresZdjecia = (id) => `/media/${id}.jpg`;
export const adresMiniatury = (id) => `/media/${id}-m.jpg`;
