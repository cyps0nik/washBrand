"use client";

import { useEffect, useRef } from 'react';

// Wspólne elementy panelu: przyciski, pola, przełącznik, ikony i okienko z potwierdzeniem.

const podstawa = 'inline-flex items-center justify-center gap-2 min-h-12 px-5 rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
export const klasaPrzycisku = {
    glowny: `${podstawa} bg-blue-600 hover:bg-blue-700 text-white`,
    zwykly: `${podstawa} bg-white hover:bg-slate-50 text-slate-800 border border-slate-300`,
    usun: `${podstawa} bg-white hover:bg-red-50 text-red-700 border border-red-300`,
    usunPewny: `${podstawa} bg-red-600 hover:bg-red-700 text-white`,
};

export const klasaPola = 'w-full min-h-12 px-4 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500';

const SCIEZKI = {
    produkty: 'M20.25 7.5l-8.25 4.75L3.75 7.5m16.5 0L12 2.75 3.75 7.5m16.5 0v9L12 21.25m-8.25-13.75v9L12 21.25m0 0v-9',
    galeria: 'M3.75 5.25h16.5v13.5H3.75zM3.75 15.5l4.5-4.5 4 4 2.5-2.5 5.5 5.5M15.5 9h.01',
    ceny: 'M9 14.5l6-6m-5.5.5h.01m4.99 5h.01M5.25 3.75h13.5v17l-2.25-1.5-2.25 1.5-2.25-1.5-2.25 1.5-2.25-1.5-2.25 1.5z',
    zapytania: 'M3.75 5.75h16.5v11.5h-9l-4.5 3.5v-3.5h-3zM8 10h8M8 13h5',
    statystyki: 'M3.75 20.25h16.5M6.5 16.5v-5M12 16.5v-12M17.5 16.5V8.5',
    plus: 'M12 5v14M5 12h14',
    wstecz: 'M15 19l-7-7 7-7',
    zamknij: 'M6 18L18 6M6 6l12 12',
    telefon: 'M3.75 5.25c0 8.28 6.72 15 15 15h1.5v-4.1l-4.4-1.65-1.6 2.1a12.2 12.2 0 01-6.85-6.85l2.1-1.6L7.85 3.75H3.75z',
    aparat: 'M3.75 7.5h3.5l1.5-2.25h6.5l1.5 2.25h3.5v11.25H3.75zM12 16a3.25 3.25 0 100-6.5 3.25 3.25 0 000 6.5z',
};

export function Ikona({ nazwa, className = 'w-6 h-6' }) {
    return (
        <svg className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path d={SCIEZKI[nazwa]} />
        </svg>
    );
}

export function Pole({ id, etykieta, podpowiedz, children }) {
    return (
        <div>
            <label htmlFor={id} className="block font-semibold text-slate-900 mb-1.5">{etykieta}</label>
            {children}
            {podpowiedz && <p className="mt-1.5 text-sm text-slate-600">{podpowiedz}</p>}
        </div>
    );
}

export function Przelacznik({ etykieta, opis, wlaczony, zajety, onZmiana }) {
    return (
        <label className="flex items-center justify-between gap-4 min-h-14 cursor-pointer">
            <span>
                <span className="block font-semibold text-slate-900">{etykieta}</span>
                <span className="block text-sm text-slate-600">{opis}</span>
            </span>
            <span className="relative shrink-0">
                <input type="checkbox" role="switch" checked={wlaczony} disabled={zajety} onChange={(e) => onZmiana(e.target.checked)} className="peer sr-only" />
                <span className="block w-14 h-8 rounded-full bg-slate-300 peer-checked:bg-blue-600 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-600" />
                <span className="absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow transition-transform peer-checked:translate-x-6" />
            </span>
        </label>
    );
}

export function Blad({ children }) {
    if (!children) return null;
    return <p role="alert" className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 font-medium">{children}</p>;
}

// Okienko „Na pewno usunąć?”
export function Potwierdzenie({ tytul, opis, trwa, onTak, onNie }) {
    const okno = useRef(null);
    useEffect(() => {
        okno.current.showModal();
    }, []);
    return (
        <dialog ref={okno} onCancel={onNie} aria-labelledby="potwierdzenie-tytul" className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-6 shadow-xl backdrop:bg-slate-900/60">
            <h2 id="potwierdzenie-tytul" className="text-xl font-bold text-slate-900 break-words">{tytul}</h2>
            <p className="mt-2 text-slate-600">{opis}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
                <button type="button" onClick={onNie} className={klasaPrzycisku.zwykly}>Anuluj</button>
                <button type="button" onClick={onTak} disabled={trwa} className={klasaPrzycisku.usunPewny}>{trwa ? 'Usuwam…' : 'Usuń'}</button>
            </div>
        </dialog>
    );
}

// Nagłówek ekranu dodawania i edycji
export function NaglowekEdycji({ tytul, powrot }) {
    return (
        <div className="flex items-center gap-2 mb-5 -ml-2">
            <a href={powrot} aria-label="Wróć do listy" className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-700">
                <Ikona nazwa="wstecz" />
            </a>
            <h1 className="text-2xl font-bold text-slate-900">{tytul}</h1>
        </div>
    );
}
