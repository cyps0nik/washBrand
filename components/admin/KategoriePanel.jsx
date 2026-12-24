"use client";

import Image from 'next/image';
import { useState } from 'react';
import { produktySekcja } from '../../data/content';
import { api } from '../../lib/apiPanelu';
import { adresMiniatury } from '../../lib/daneStrony';
import { odmien } from '../../lib/tekst';
import { Blad, Ikona, NaglowekEdycji, Pole, Potwierdzenie, klasaPola, klasaPrzycisku } from './wspolne';

const LISTA = '#produkty/kategorie';

// Kategorie sklepu: lista (#produkty/kategorie) i edycja (#produkty/kategorie/<id> albo /nowa)
export default function KategoriePanel({ kategorie, produkty, wybrana, onStan, onKomunikat, onBladApi }) {
    if (!kategorie) {
        return (
            <>
                <NaglowekEdycji tytul="Kategorie" powrot="#produkty" />
                <Blad>Baza wymaga aktualizacji: „npm run baza” (na komputerze: ponownie „npm run preview”).</Blad>
            </>
        );
    }

    const kategoria = kategorie.find((k) => k.id === wybrana);
    if (kategoria || wybrana === 'nowa') {
        return <EdycjaKategorii key={wybrana} kategoria={kategoria} kategorie={kategorie} produkty={produkty} onStan={onStan} onKomunikat={onKomunikat} onBladApi={onBladApi} />;
    }

    return (
        <>
            <NaglowekEdycji tytul="Kategorie" powrot="#produkty" />
            <p className="text-slate-700 mb-5">
                Klient wybiera kategorię w sklepie i widzi tylko te produkty. Nazwy wymyślasz sam. Produkty bez kategorii klient znajdzie pod „{produktySekcja.pozostale}”.
            </p>
            {kategorie.length > 0 && (
                <ul className="bg-white rounded-2xl divide-y divide-slate-200 overflow-hidden mb-5">
                    {kategorie.map(({ id, nazwa }) => {
                        const ile = produkty.filter((p) => p.kategoria === id).length;
                        return (
                            <li key={id}>
                                <a href={`${LISTA}/${id}`} className="flex items-center gap-4 min-h-16 px-5 py-3 hover:bg-slate-50">
                                    <span className="min-w-0 flex-grow">
                                        <span className="block font-semibold text-slate-900 break-words">{nazwa}</span>
                                        <span className="block text-sm text-slate-600">{ile > 0 ? `${ile} ${odmien(ile, 'produkt', 'produkty', 'produktów')}` : 'Pusta, klient jej nie widzi'}</span>
                                    </span>
                                    <Ikona nazwa="wstecz" className="w-5 h-5 rotate-180 text-slate-400" />
                                </a>
                            </li>
                        );
                    })}
                </ul>
            )}
            <a href={`${LISTA}/nowa`} className={`${klasaPrzycisku.glowny} w-full sm:w-auto`}><Ikona nazwa="plus" className="w-5 h-5" />Dodaj kategorię</a>
        </>
    );
}

function EdycjaKategorii({ kategoria, kategorie, produkty, onStan, onKomunikat, onBladApi }) {
    const [nazwa, setNazwa] = useState(kategoria?.nazwa ?? '');
    const [zaznaczone, setZaznaczone] = useState(() => new Set(produkty.filter((p) => kategoria && p.kategoria === kategoria.id).map((p) => p.id)));
    // Kolejność ustalamy raz, żeby zaznaczany produkt nie uciekał spod palca: najpierw z tej kategorii, potem bez żadnej
    const [kolejnosc] = useState(() => {
        const waga = (p) => (kategoria && p.kategoria === kategoria.id ? 0 : p.kategoria ? 2 : 1);
        return [...produkty].sort((a, b) => waga(a) - waga(b)).map((p) => p.id);
    });
    const [blad, setBlad] = useState('');
    const [trwa, setTrwa] = useState('');
    const [usuwanie, setUsuwanie] = useState(false);

    const lista = kolejnosc.map((id) => produkty.find((p) => p.id === id)).filter(Boolean);

    const wykonaj = async (akcja, komunikat) => {
        setBlad('');
        try {
            onStan(await akcja());
            onKomunikat(komunikat);
            window.location.hash = LISTA;
        } catch (err) {
            setUsuwanie(false);
            setBlad(err.message);
            onBladApi(err);
        } finally {
            setTrwa('');
        }
    };

    const zapisz = (e) => {
        e.preventDefault();
        if (!nazwa.trim()) return setBlad('Podaj nazwę kategorii.');
        setTrwa('Zapisuję…');
        const dane = { nazwa, produkty: [...zaznaczone] };
        return wykonaj(() => (kategoria ? api('PUT', `kategorie/${kategoria.id}`, dane) : api('POST', 'kategorie', dane)), 'Kategoria zapisana.');
    };

    const usun = () => {
        setTrwa('Usuwam…');
        return wykonaj(() => api('DELETE', `kategorie/${kategoria.id}`), 'Kategoria usunięta.');
    };

    const przelacz = (id) => setZaznaczone((stare) => {
        const nowe = new Set(stare);
        if (!nowe.delete(id)) nowe.add(id);
        return nowe;
    });

    return (
        <form onSubmit={zapisz} noValidate>
            <NaglowekEdycji tytul={kategoria ? 'Zmień kategorię' : 'Nowa kategoria'} powrot={LISTA} />

            <div className="bg-white rounded-2xl p-5 pb-0">
                <Pole id="kategoria-nazwa" etykieta="Nazwa">
                    <input id="kategoria-nazwa" value={nazwa} onChange={(e) => setNazwa(e.target.value)} maxLength={40} autoComplete="off" placeholder="np. Narzędzia" className={klasaPola} />
                </Pole>

                {lista.length > 0 && (
                    <fieldset className="mt-6">
                        <legend className="font-semibold text-slate-900">Zaznacz produkty z tej kategorii</legend>
                        <ul className="mt-2 divide-y divide-slate-200 border-t border-slate-200">
                            {lista.map((produkt) => {
                                const inna = produkt.kategoria !== kategoria?.id && kategorie.find((k) => k.id === produkt.kategoria);
                                return (
                                    <li key={produkt.id}>
                                        <label className="flex items-center gap-3 min-h-16 py-2 cursor-pointer">
                                            <input type="checkbox" checked={zaznaczone.has(produkt.id)} onChange={() => przelacz(produkt.id)} className="w-6 h-6 shrink-0 accent-blue-600" />
                                            <Image src={adresMiniatury(produkt.zdjecia[0])} alt="" width={48} height={48} className="w-12 h-12 shrink-0 rounded-lg object-cover bg-slate-100" />
                                            <span className="min-w-0">
                                                <span className="block font-medium text-slate-900 leading-snug line-clamp-2 break-words">{produkt.nazwa}</span>
                                                {inna && <span className="block text-sm text-slate-600 break-words">teraz w: {inna.nazwa}</span>}
                                            </span>
                                        </label>
                                    </li>
                                );
                            })}
                        </ul>
                    </fieldset>
                )}

                {/* Przyklejone nad dolnym menu, żeby przy długiej liście nie trzeba było jej przewijać do końca */}
                <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-0 -mx-5 mt-5 px-5 py-4 space-y-3 bg-white border-t border-slate-200 rounded-b-2xl">
                    <Blad>{blad}</Blad>
                    <button type="submit" disabled={Boolean(trwa)} className={`${klasaPrzycisku.glowny} w-full`}>
                        {trwa || (kategoria ? 'Zapisz zmiany' : 'Dodaj kategorię')}{!trwa && zaznaczone.size > 0 && ` (${zaznaczone.size} ${odmien(zaznaczone.size, 'produkt', 'produkty', 'produktów')})`}
                    </button>
                </div>
            </div>

            {kategoria && <button type="button" disabled={Boolean(trwa)} onClick={() => setUsuwanie(true)} className={`${klasaPrzycisku.usun} mt-5 w-full`}>Usuń kategorię</button>}

            {usuwanie && (
                <Potwierdzenie
                    tytul={`Usunąć kategorię „${kategoria.nazwa}”?`}
                    opis="Produkty zostaną w sklepie, tylko bez kategorii."
                    trwa={Boolean(trwa)}
                    onTak={usun}
                    onNie={() => setUsuwanie(false)}
                />
            )}
        </form>
    );
}
