"use client";

import Link from 'next/link';
import { useActionState, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { firma, formularz, produktySekcja } from '../data/content';
import { limityFormularza } from '../lib/limityFormularza';
import { wyslijZapytanie } from '../lib/wyslijZapytanie';
import { kwota } from '../lib/cena';
import Ikona from './Ikona';
import ZdjeciaProduktu from './ZdjeciaProduktu';
import { etykieta as klasaEtykiety, link, pole as klasaPola, przyciskCichy, przyciskGlowny } from './klasy';

const telefon = `tel:${firma.telefon.replace(/\s/g, '')}`;

export function Dostepnosc({ produkt }) {
    return (
        <p className={`font-medium ${produkt.dostepny ? 'text-lisc-ciemny' : 'text-grafit-jasny'}`}>
            {produkt.dostepny ? produktySekcja.dostepny : produktySekcja.niedostepny}
        </p>
    );
}

// Szczegóły produktu: wszystkie zdjęcia, opis, telefon i krótki formularz „Zapytaj o produkt"
export default function OknoProduktu({ produkt, onZamknij }) {
    const okno = useRef(null);
    const naTle = useRef(false); // czy naciśnięcie zaczęło się na tle, a nie w oknie
    const [pytanie, setPytanie] = useState(false);

    // Zamknięcie przy znikaniu (np. przycisk „wstecz") oddaje fokus produktowi, z którego otwarto okno
    useLayoutEffect(() => {
        const element = okno.current;
        element.showModal();
        return () => element.close();
    }, []);

    return (
        <dialog
            ref={okno}
            onClose={() => !okno.current?.open && onZamknij()}
            onPointerDown={(e) => { naTle.current = e.target === okno.current; }}
            onClick={(e) => naTle.current && e.target === okno.current && okno.current.close()}
            aria-labelledby="produkt-tytul"
            className="mx-auto mb-0 mt-auto sm:my-auto w-full max-w-none sm:w-[calc(100%-3rem)] sm:max-w-lg lg:max-w-5xl max-h-[94dvh] overflow-y-auto overscroll-contain rounded-t-2xl sm:rounded-xl bg-white p-0 backdrop:bg-grafit/70"
        >
            <div className="sticky top-0 z-10 h-0 flex justify-end">
                <button type="button" onClick={() => okno.current.close()} aria-label="Zamknij" className="m-3 w-11 h-11 shrink-0 flex items-center justify-center rounded-full bg-white text-grafit border border-fuga hover:bg-kostka">
                    <Ikona nazwa="zamknij" className="w-6 h-6" />
                </button>
            </div>

            <div className="lg:grid lg:grid-cols-2">
                <ZdjeciaProduktu zdjecia={produkt.zdjecia} nazwa={produkt.nazwa} />

                <div className="p-5 pb-8 sm:p-8">
                    <h2 id="produkt-tytul" className="text-2xl lg:text-3xl font-bold text-grafit break-words lg:pr-12">{produkt.nazwa}</h2>
                    <p className="mt-2 text-3xl font-bold text-grafit">{kwota(produkt.cena)} zł</p>
                    <Dostepnosc produkt={produkt} />

                    <div className="mt-5 flex flex-col gap-3">
                        <a href={telefon} className={`${przyciskGlowny} w-full !px-3`}>
                            <Ikona nazwa="telefon" className="w-5 h-5 max-[22rem]:hidden" />
                            <span>{produktySekcja.zadzwon} <span className="whitespace-nowrap">{firma.telefon}</span></span>
                        </a>
                        {!pytanie && (
                            <button type="button" onClick={() => setPytanie(true)} className={`${przyciskCichy} w-full`}>
                                {produktySekcja.zapytaj}
                            </button>
                        )}
                    </div>

                    {pytanie && <Pytanie produkt={produkt} />}
                    {produkt.opis && <p className="mt-6 text-lg text-grafit-jasny whitespace-pre-line break-words">{produkt.opis}</p>}
                </div>
            </div>
        </dialog>
    );
}

// Wymagany tylko telefon, reszta opcjonalna
function Pytanie({ produkt }) {
    const poleTelefonu = useRef(null);
    const poczatek = useRef(0); // pułapka czasowa na boty, tak jak w formularzu wyceny
    const [stan, akcja, trwa] = useActionState(
        (_poprzedni, formData) => wyslijZapytanie(formData, Date.now() - poczatek.current),
        { success: false, error: null }
    );
    const wartosci = stan.wartosci || {};

    useEffect(() => {
        poczatek.current = Date.now();
        poleTelefonu.current.focus();
    }, []);

    if (stan.success) {
        return (
            <div role="status" className="mt-6 p-5 bg-kostka rounded-lg text-grafit">
                <p className="font-bold text-lg">{formularz.sukcesNaglowek}</p>
                <p>{formularz.sukcesOpis}</p>
            </div>
        );
    }

    return (
        <form action={akcja} aria-label={produktySekcja.zapytaj} className="mt-6 pt-6 border-t border-fuga space-y-4">
            {stan.error && (
                <div role="alert" className="p-4 bg-red-50 text-red-800 rounded-lg border border-red-300">
                    {stan.error}
                    {stan.zadzwon && <a href={telefon} className="block mt-1 text-base font-bold underline">{firma.telefon}</a>}
                </div>
            )}
            <input type="hidden" name="produkt" value={produkt.nazwa} />
            <div>
                <label htmlFor="pytanie-telefon" className={klasaEtykiety}>{formularz.poleTelefon}</label>
                <input ref={poleTelefonu} required type="tel" id="pytanie-telefon" name="telefon" maxLength={limityFormularza.telefon} aria-invalid={stan.pole === 'telefon' || undefined} defaultValue={wartosci.telefon} autoComplete="tel" placeholder={formularz.przykladTelefon} className={klasaPola} />
            </div>
            <div>
                <label htmlFor="pytanie-imie" className={klasaEtykiety}>{formularz.poleImie}</label>
                <input type="text" id="pytanie-imie" name="imie" maxLength={limityFormularza.imie} defaultValue={wartosci.imie} autoComplete="name" placeholder={formularz.przykladImie} className={klasaPola} />
            </div>
            <div>
                <label htmlFor="pytanie-opis" className={klasaEtykiety}>{produktySekcja.poleWiadomosc}</label>
                <textarea id="pytanie-opis" name="opis" maxLength={limityFormularza.opis} rows="3" defaultValue={wartosci.opis} placeholder={produktySekcja.przykladWiadomosc} className={klasaPola} />
            </div>
            {/* Pułapka na boty – ukryta przed ludźmi i czytnikami ekranu */}
            <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
                <label>Nie wypełniaj tego pola<input type="text" name="strona_www" tabIndex={-1} autoComplete="off" /></label>
            </div>
            <button type="submit" disabled={trwa} className={`${przyciskGlowny} w-full`}>
                {trwa ? formularz.przyciskWysylanie : produktySekcja.wyslij}
            </button>
            <p className="text-sm text-grafit-jasny leading-relaxed">
                {formularz.klauzulaRodo}{' '}
                <Link href="/polityka-prywatnosci" className={link}>{formularz.linkPolityka}</Link>.
            </p>
        </form>
    );
}
