"use client";

import Link from 'next/link';
import { useActionState, useEffect, useRef, useState } from 'react';
import { firma, formularz } from '../data/content';
import { limityFormularza } from '../lib/limityFormularza';
import { bezSierotek } from '../lib/tekst';
import { wyslijZapytanie } from '../lib/wyslijZapytanie';
import Ikona from './Ikona';
import { etykieta, kontener, link, naglowek, pole, przyciskCichy, przyciskGlowny } from './klasy';

// Po wysłaniu można zacząć od nowa: zmiana `proba.numer` tworzy pusty formularz z nową pułapką czasową
export default function FormularzWyceny() {
    // Metraż trzymamy tutaj, bo może go wpisać kalkulator (zdarzenie „kalkulator:metraz")
    const [metraz, setMetraz] = useState('');
    const [proba, setProba] = useState({ numer: 0, fokus: false });
    const wyslane = useRef(false);

    const odNowa = (fokus) => {
        wyslane.current = false;
        setProba(({ numer }) => ({ numer: numer + 1, fokus }));
    };

    useEffect(() => {
        const odbierz = (e) => {
            setMetraz(e.detail);
            // Klient wycenia coś jeszcze: zamiast podziękowania znów pokazujemy formularz
            if (wyslane.current) odNowa(false);
        };
        window.addEventListener('kalkulator:metraz', odbierz);
        return () => window.removeEventListener('kalkulator:metraz', odbierz);
    }, []);

    return (
        <section id="formularz" className="py-16 lg:py-20 bg-white">
            <div className={`${kontener} grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
                <div>
                    <h2 className={naglowek}>{formularz.naglowek}</h2>
                    <p className="mt-3 text-lg text-grafit-jasny">{bezSierotek(formularz.opis)}</p>
                    {/* Na telefonach numer jest na dolnym pasku */}
                    <p className="hidden lg:block mt-8 text-grafit-jasny">
                        {formularz.sukcesPilne}
                        <a href={`tel:${firma.telefon.replace(/\s/g, '')}`} className={`block w-fit text-2xl font-semibold ${link}`}>{firma.telefon}</a>
                    </p>
                </div>
                <Formularz
                    key={proba.numer}
                    fokus={proba.fokus}
                    metraz={metraz}
                    setMetraz={setMetraz}
                    onWyslano={() => { wyslane.current = true; }}
                    onKolejne={() => { setMetraz(''); odNowa(true); }}
                />
            </div>
        </section>
    );
}

function Formularz({ fokus, metraz, setMetraz, onWyslano, onKolejne }) {
    // Pułapka czasowa: Worker odrzuca zgłoszenia wysłane w pierwszych sekundach po wczytaniu formularza
    const poczatek = useRef(0);
    useEffect(() => {
        poczatek.current = Date.now();
    }, []);

    const [state, formAction, isPending] = useActionState(
        async (_poprzedni, formData) => {
            const wynik = await wyslijZapytanie(formData, Date.now() - poczatek.current);
            if (wynik.success) onWyslano();
            return wynik;
        },
        { success: false, error: null }
    );
    const wartosci = state.wartosci || {};
    const bladTelefonu = state.pole === 'telefon';
    const wynikRef = useRef(null);
    const telefonRef = useRef(null);

    // Po wysłaniu pokazujemy wynik: przewijamy do niego i przenosimy fokus (ważne na telefonach)
    // na komunikat albo na pole z błędem, żeby czytnik ekranu też go odczytał
    useEffect(() => {
        if (!state.success && !state.error) return;
        const bezRuchu = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        wynikRef.current?.scrollIntoView({ behavior: bezRuchu ? 'auto' : 'smooth', block: 'center' });
        (bladTelefonu ? telefonRef : wynikRef).current?.focus({ preventScroll: true });
    }, [state, bladTelefonu]);

    useEffect(() => {
        if (fokus) telefonRef.current?.focus();
    }, [fokus]);

    if (state.success) {
        return (
            <div ref={wynikRef} tabIndex={-1} role="status" className="p-6 sm:p-8 self-start bg-kostka rounded-xl outline-none">
                <h3 className="flex items-center gap-2.5 text-2xl font-semibold text-grafit">
                    <Ikona nazwa="ptaszek" grubosc={3} className="w-7 h-7 text-lisc-ciemny" />
                    {formularz.sukcesNaglowek}
                </h3>
                <p className="mt-2 text-lg text-grafit-jasny">{formularz.sukcesOpis}</p>
                <p className="mt-6 font-medium text-grafit">{formularz.sukcesPilne}</p>
                <div className="mt-2 flex flex-col sm:flex-row gap-3">
                    <a href={`tel:${firma.telefon.replace(/\s/g, '')}`} className={przyciskGlowny}>
                        <Ikona nazwa="telefon" />
                        {firma.telefon}
                    </a>
                    <button type="button" onClick={onKolejne} className={przyciskCichy}>{formularz.kolejne}</button>
                </div>
            </div>
        );
    }

    return (
        <form action={formAction} className="space-y-5">
            {state.error && (
                <div ref={wynikRef} id="wycena-blad" tabIndex={-1} role="alert" className="p-4 bg-red-50 text-red-800 rounded-lg border border-red-300 outline-none">
                    {state.error}
                    {state.zadzwon && (
                        <a href={`tel:${firma.telefon.replace(/\s/g, '')}`} className={`${przyciskGlowny} w-full mt-3`}>
                            <Ikona nazwa="telefon" />
                            {firma.telefon}
                        </a>
                    )}
                </div>
            )}

            <div className="grid sm:grid-cols-2 gap-5">
                <div>
                    <label htmlFor="wycena-telefon" className={etykieta}>{formularz.poleTelefon}</label>
                    <input
                        required
                        ref={telefonRef}
                        aria-invalid={bladTelefonu || undefined}
                        aria-describedby={bladTelefonu ? 'wycena-blad' : undefined}
                        type="tel"
                        id="wycena-telefon"
                        name="telefon"
                        maxLength={limityFormularza.telefon}
                        inputMode="tel"
                        defaultValue={wartosci.telefon}
                        autoComplete="tel"
                        placeholder={formularz.przykladTelefon}
                        className={pole}
                    />
                </div>
                <div>
                    <label htmlFor="wycena-imie" className={etykieta}>{formularz.poleImie}</label>
                    <input
                        type="text"
                        id="wycena-imie"
                        name="imie"
                        maxLength={limityFormularza.imie}
                        defaultValue={wartosci.imie}
                        autoComplete="name"
                        placeholder={formularz.przykladImie}
                        className={pole}
                    />
                </div>
                <div>
                    <label htmlFor="wycena-miejscowosc" className={etykieta}>{formularz.poleMiejscowosc} (do {firma.zasiegKm} km)</label>
                    <input
                        type="text"
                        id="wycena-miejscowosc"
                        name="miejscowosc"
                        maxLength={limityFormularza.miejscowosc}
                        defaultValue={wartosci.miejscowosc}
                        autoComplete="address-level2"
                        placeholder={formularz.przykladMiejscowosc}
                        className={pole}
                    />
                </div>
                <div>
                    <label htmlFor="wycena-metraz" className={etykieta}>{formularz.poleMetraz}</label>
                    <input
                        type="text"
                        id="wycena-metraz"
                        name="metraz"
                        maxLength={limityFormularza.metraz}
                        value={metraz}
                        onChange={(e) => setMetraz(e.target.value)}
                        placeholder={formularz.przykladMetraz}
                        className={pole}
                    />
                </div>
            </div>

            <div>
                <label htmlFor="wycena-opis" className={etykieta}>{formularz.poleOpis}</label>
                <textarea
                    id="wycena-opis"
                    name="opis"
                    maxLength={limityFormularza.opis}
                    defaultValue={wartosci.opis}
                    rows="3"
                    placeholder={formularz.przykladOpis}
                    className={pole}
                ></textarea>
            </div>

            {/* Pułapka na boty – ukryta przed ludźmi i czytnikami ekranu */}
            <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
                <label>
                    Nie wypełniaj tego pola
                    <input type="text" name="strona_www" tabIndex={-1} autoComplete="off" />
                </label>
            </div>

            <button type="submit" disabled={isPending} className={`${przyciskGlowny} w-full sm:w-auto sm:px-10`}>
                {isPending ? formularz.przyciskWysylanie : formularz.przycisk}
            </button>

            {/* Klauzula informacyjna RODO */}
            <p className="text-sm text-grafit-jasny leading-relaxed max-w-prose">
                {formularz.klauzulaRodo}{' '}
                <Link href="/polityka-prywatnosci" className={link}>{formularz.linkPolityka}</Link>.
            </p>
        </form>
    );
}
