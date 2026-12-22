"use client";

import { useState } from 'react';
import { firma, produktySekcja } from '../data/content';
import { useDaneStrony } from '../lib/daneStrony';
import { kwota } from '../lib/cena';
import ZdjeciaProduktu from './ZdjeciaProduktu';
import PytanieOProdukt from './PytanieOProdukt';

const telefon = `tel:${firma.telefon.replace(/\s/g, '')}`;

export default function ListaProduktow() {
    const { produkty, gotowe, blad } = useDaneStrony();
    const [wybrany, setWybrany] = useState(null); // produkt, o który pyta klient

    if (!gotowe) return <div className="h-64" aria-busy="true" />;

    // Bez produktów Worker zwraca 404, więc pusta lista to tu tylko nieudane pobranie danych
    if (blad || produkty.length === 0) {
        return (
            <p className="text-center text-lg text-gray-700 py-8">
                {produktySekcja.blad}{' '}
                <a href={telefon} className="font-bold text-blue-700 underline whitespace-nowrap">{firma.telefon}</a>
            </p>
        );
    }

    return (
        <>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {produkty.map((produkt) => (
                    <li key={produkt.id} className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
                        <ZdjeciaProduktu zdjecia={produkt.zdjecia} nazwa={produkt.nazwa} />

                        <div className="p-5 flex flex-col flex-grow">
                            <h2 className="text-xl font-bold text-gray-900 leading-tight break-words">{produkt.nazwa}</h2>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
                                <span className="text-2xl font-black text-blue-700">{kwota(produkt.cena)} zł</span>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${produkt.dostepny ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'}`}>
                                    {produkt.dostepny ? produktySekcja.dostepny : produktySekcja.niedostepny}
                                </span>
                            </div>
                            {produkt.opis && <p className="text-gray-600 mt-3 whitespace-pre-line break-words">{produkt.opis}</p>}

                            <div className="grid grid-cols-2 gap-2 mt-auto pt-5">
                                <a href={telefon} className="flex items-center justify-center text-center bg-white text-blue-700 border border-blue-600 hover:bg-blue-50 font-bold py-2.5 px-3 rounded-lg transition-colors">
                                    {produktySekcja.zadzwon}
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setWybrany(produkt)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-3 rounded-lg transition-colors"
                                >
                                    {produktySekcja.zapytaj}
                                </button>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>

            {wybrany && <PytanieOProdukt key={wybrany.id} produkt={wybrany} onZamknij={() => setWybrany(null)} />}
        </>
    );
}
