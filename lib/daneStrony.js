"use client";

// Dane z panelu (produkty, galeria, stawki za m²) dla komponentów strony.
// Worker dokleja je do HTML w <script id="dane-strony">, więc zwykle są od razu.
// Gdy ich tam nie ma (np. podstrona polityki, `npm run dev`), pobieramy je z /api/strona.
//
// Sklep może mieć dużo produktów, dlatego wszystkie z opisami dostaje tylko /produkty (usePelneDane).
// Reszta strony ma skrót: kilka pierwszych produktów i ich liczbę w `ileProduktow` (useDaneStrony).

import { useSyncExternalStore } from 'react';
import { stawki } from '../data/content.js';

const DOMYSLNE = { produkty: [], ileProduktow: 0, kategorie: [], galeria: [], stawki, gotowe: false, blad: false };

let dane = null; // skrót albo całość
let pelne = null; // tylko całość
const pobierane = new Set();
const sluchacze = new Set();

const przyjmij = (nowe) => {
    dane = { ...DOMYSLNE, ileProduktow: nowe.produkty.length, ...nowe, gotowe: true };
    if (!nowe.skrot) pelne = dane;
};

function odczytaj() {
    const wHtml = !dane && document.getElementById('dane-strony');
    if (wHtml) przyjmij(JSON.parse(wHtml.textContent));
    return dane ?? DOMYSLNE;
}

function odczytajPelne() {
    odczytaj();
    return pelne ?? DOMYSLNE;
}

function pobierz(adres, naBlad) {
    if (pobierane.has(adres)) return;
    pobierane.add(adres);
    fetch(adres)
        .then((odp) => (odp.ok ? odp.json() : Promise.reject(new Error(`HTTP ${odp.status}`))))
        .then(przyjmij)
        .catch(naBlad)
        .then(() => {
            pobierane.delete(adres);
            sluchacze.forEach((powiadom) => powiadom());
        });
}

const nieudane = { ...DOMYSLNE, gotowe: true, blad: true };

function subskrybuj(powiadom) {
    sluchacze.add(powiadom);
    if (!odczytaj().gotowe) pobierz('/api/strona?skrot', () => { dane ??= nieudane; });
    return () => sluchacze.delete(powiadom);
}

function subskrybujPelne(powiadom) {
    sluchacze.add(powiadom);
    // Po nieudanym pobraniu kolejne wejście do sklepu próbuje jeszcze raz
    if (!odczytajPelne().gotowe || pelne.blad) pobierz('/api/strona', () => { pelne = nieudane; });
    return () => sluchacze.delete(powiadom);
}

export const useDaneStrony = () => useSyncExternalStore(subskrybuj, odczytaj, () => DOMYSLNE);
export const usePelneDane = () => useSyncExternalStore(subskrybujPelne, odczytajPelne, () => DOMYSLNE);

export const adresZdjecia = (id) => `/media/${id}.jpg`;
export const adresMiniatury = (id) => `/media/${id}-m.jpg`;
