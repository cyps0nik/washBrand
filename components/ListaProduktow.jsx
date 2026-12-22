"use client";

import { useState } from 'react';
import { firma, produktySekcja } from '../data/content';
import { useDaneStrony } from '../lib/daneStrony';
import { kwota } from '../lib/cena';
import ZdjeciaProduktu from './ZdjeciaProduktu';
import PytanieOProdukt from './PytanieOProdukt';
import { link, przyciskCichy, przyciskGlowny } from './klasy';

const telefon = `tel:${firma.telefon.replace(/\s/g, '')}`;

export default function ListaProduktow() {
    const { produkty, gotowe, blad } = useDaneStrony();
    const [wybrany, setWybrany] = useState(null); // produkt, o który pyta klient

    if (!gotowe) return <div className="h-64" aria-busy="true" />;

    // Bez produktów Worker zwraca 404, więc pusta lista to tu tylko nieudane pobranie danych
    if (blad || produkty.length === 0) {
        return (
            <p className="text-lg text-grafit-jasny py-8">
                {produktySekcja.blad}{' '}
                <a href={telefon} className={`font-semibold whitespace-nowrap ${link}`}>{firma.telefon}</a>
            </p>
        );
    }

    return (
        <>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {produkty.map((produkt) => (
                    <li key={produkt.id} className="bg-white rounded-xl border border-fuga flex flex-col overflow-hidden">
                        <ZdjeciaProduktu zdjecia={produkt.zdjecia} nazwa={produkt.nazwa} />

                        <div className="p-5 flex flex-col flex-grow">
                            <h2 className="text-xl font-semibold text-grafit leading-tight break-words">{produkt.nazwa}</h2>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
                                <span className="text-2xl font-bold text-grafit">{kwota(produkt.cena)} zł</span>
                                <span className={`font-medium ${produkt.dostepny ? 'text-lisc-ciemny' : 'text-grafit-jasny'}`}>
                                    {produkt.dostepny ? produktySekcja.dostepny : produktySekcja.niedostepny}
                                </span>
                            </div>
                            {produkt.opis && <p className="text-grafit-jasny mt-3 whitespace-pre-line break-words">{produkt.opis}</p>}

                            <div className="grid grid-cols-2 gap-2 mt-auto pt-5">
                                <a href={telefon} className={`${przyciskCichy} !px-3`}>
                                    {produktySekcja.zadzwon}
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setWybrany(produkt)}
                                    className={`${przyciskGlowny} !px-3`}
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
