"use client";

import Link from 'next/link';
import { useActionState, useEffect, useRef } from 'react';
import { firma, formularz, produktySekcja } from '../data/content';
import { limityFormularza } from '../lib/limityFormularza';
import { wyslijZapytanie } from '../lib/wyslijZapytanie';
import { kwota } from '../lib/cena';

const klasaPola = 'w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none';
const klasaEtykiety = 'block text-sm font-semibold text-gray-700 mb-1';

// Okienko „Zapytaj o produkt": wymagany tylko telefon, reszta opcjonalna
export default function PytanieOProdukt({ produkt, onZamknij }) {
    const okno = useRef(null);
    const naTle = useRef(false); // czy naciśnięcie zaczęło się na tle, a nie w formularzu
    const poczatek = useRef(0); // pułapka czasowa na boty, tak jak w formularzu wyceny
    const [stan, akcja, trwa] = useActionState(
        (_poprzedni, formData) => wyslijZapytanie(formData, Date.now() - poczatek.current),
        { success: false, error: null }
    );
    const wartosci = stan.wartosci || {};

    useEffect(() => {
        poczatek.current = Date.now();
        okno.current.showModal();
    }, []);

    return (
        <dialog
            ref={okno}
            onClose={onZamknij}
            onPointerDown={(e) => { naTle.current = e.target === okno.current; }}
            onClick={(e) => naTle.current && e.target === okno.current && okno.current.close()}
            aria-labelledby="pytanie-tytul"
            className="m-auto w-[calc(100%-2rem)] max-w-md max-h-[calc(100dvh-2rem)] rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-900/60"
        >
            <div className="p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="min-w-0">
                        <h2 id="pytanie-tytul" className="text-xl font-bold text-gray-900">{produktySekcja.zapytaj}</h2>
                        <p className="text-gray-600 break-words">{produkt.nazwa}</p>
                        <p className="font-bold text-blue-700">{kwota(produkt.cena)} zł</p>
                    </div>
                    <button type="button" onClick={() => okno.current.close()} aria-label="Zamknij" className="-mt-2 -mr-2 w-11 h-11 shrink-0 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {stan.success ? (
                    <div role="status" className="p-5 bg-green-50 border border-green-200 rounded-xl text-center text-green-800">
                        <p className="font-bold text-lg">{formularz.sukcesNaglowek}</p>
                        <p>{formularz.sukcesOpis}</p>
                    </div>
                ) : (
                    <form action={akcja} className="space-y-4">
                        {stan.error && (
                            <div role="alert" className="p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">
                                {stan.error}
                                {stan.zadzwon && (
                                    <a href={`tel:${firma.telefon.replace(/\s/g, '')}`} className="block mt-1 text-base font-bold underline">{firma.telefon}</a>
                                )}
                            </div>
                        )}
                        <input type="hidden" name="produkt" value={produkt.nazwa} />
                        <div>
                            <label htmlFor="pytanie-telefon" className={klasaEtykiety}>{formularz.poleTelefon}</label>
                            <input required type="tel" id="pytanie-telefon" name="telefon" maxLength={limityFormularza.telefon} aria-invalid={stan.pole === 'telefon' || undefined} defaultValue={wartosci.telefon} autoComplete="tel" placeholder={formularz.przykladTelefon} className={klasaPola} />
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
                        <button type="submit" disabled={trwa} className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold rounded-xl transition-colors">
                            {trwa ? formularz.przyciskWysylanie : produktySekcja.wyslij}
                        </button>
                        <p className="text-xs text-gray-500 leading-relaxed">
                            {formularz.klauzulaRodo}{' '}
                            <Link href="/polityka-prywatnosci" className="text-blue-700 underline">{formularz.linkPolityka}</Link>.
                        </p>
                    </form>
                )}
            </div>
        </dialog>
    );
}
