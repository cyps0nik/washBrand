"use client";

import { useEffect } from 'react';

// Anonimowy licznik: wysyła samą nazwę, np. „telefon”. Bez ciasteczek i danych o osobie.
// Wyniki widać w panelu w „Statystykach”, a listę liczonych rzeczy trzyma lib/liczone.js.

const LINKI = [['telefon', 'a[href^="tel:"]'], ['whatsapp', 'a[href^="https://wa.me/"]'], ['email', 'a[href^="mailto:"]']];

// Najwyżej raz na wejście, żeby kilka kliknięć tej samej osoby nie zawyżało wyniku
const policzone = new Set();
function policz(co) {
    if (policzone.has(co)) return;
    policzone.add(co);
    navigator.sendBeacon?.('/api/licznik', co);
}

export default function Licznik() {
    useEffect(() => {
        const naKlik = ({ target }) => LINKI.forEach(([co, selektor]) => target.closest?.(selektor) && policz(co));
        const naZmiane = ({ target }) => target.closest?.('#kalkulator') && policz('kalkulator');
        document.addEventListener('click', naKlik);
        document.addEventListener('input', naZmiane);
        return () => {
            document.removeEventListener('click', naKlik);
            document.removeEventListener('input', naZmiane);
        };
    }, []);
    return null;
}
