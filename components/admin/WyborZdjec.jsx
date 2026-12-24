"use client";

import Image from 'next/image';
import { useState } from 'react';
import { adresZdjecia } from '../../lib/daneStrony';
import { api } from '../../lib/apiPanelu';
import { przygotujMiniature, przygotujZdjecie } from '../../lib/zdjecia';
import { Ikona } from './wspolne';

// Zdjęcie w panelu to { klucz, id, jpg, podglad }: `id` ma zdjęcie już wysłane, a `jpg` czekające na wysłanie.
export const zapisane = (id) => ({ klucz: id, id, podglad: adresZdjecia(id) });

const nowe = (jpg) => {
    const podglad = URL.createObjectURL(jpg);
    return { klucz: podglad, jpg, podglad };
};

// Wysyła zdjęcia, których jeszcze nie ma na serwerze, i zwraca listę id w tej samej kolejności.
// Zapamiętuje id w zdjęciu, więc po zerwaniu połączenia ponowny zapis nie wysyła wszystkiego od nowa.
// `miniatury` = dodatkowo mała wersja do listy produktów, żeby klientowi szybko się wczytała.
export async function wyslijZdjecia(zdjecia, onPostep, { miniatury = false } = {}) {
    const doWyslania = zdjecia.filter((zdjecie) => !zdjecie.id);
    for (const [i, zdjecie] of doWyslania.entries()) {
        onPostep(doWyslania.length > 1 ? `Wysyłam zdjęcie ${i + 1} z ${doWyslania.length}…` : 'Wysyłam zdjęcie…');
        zdjecie.id = (await api('POST', 'zdjecia', zdjecie.jpg)).id;
        // Bez miniatury strona pokaże duże zdjęcie, więc błąd nie zatrzymuje zapisu
        if (miniatury) await przygotujMiniature(zdjecie.jpg).then((mala) => api('PUT', `zdjecia/${zdjecie.id}`, mala)).catch(() => {});
    }
    onPostep('Zapisuję…');
    return zdjecia.map((zdjecie) => zdjecie.id);
}

function PrzyciskAparatu({ etykieta, wiele, zajety, onPliki, className }) {
    return (
        <label className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-400 bg-slate-50 hover:bg-blue-50 hover:border-blue-500 text-slate-700 font-semibold text-center cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-blue-600 ${className}`}>
            <Ikona nazwa="aparat" className="w-8 h-8" />
            <span className="px-2 text-sm">{etykieta}</span>
            <input
                type="file"
                accept="image/*"
                multiple={wiele}
                disabled={zajety}
                className="sr-only"
                onChange={(e) => {
                    onPliki([...e.target.files]);
                    e.target.value = ''; // pozwala wybrać to samo zdjęcie jeszcze raz
                }}
            />
        </label>
    );
}

// Kilka zdjęć produktu. Pierwsze jest główne; dotknięcie innego ustawia je jako główne.
// Zmniejszanie zdjęć w telefonie chwilę trwa, a w tym czasie można już przestawiać i usuwać inne. Dlatego `onZmiana`
// dostaje funkcję działającą na aktualnej liście, a `onCzeka` (+1/-1) pozwala wstrzymać zapis do końca wczytywania.
export function ZdjeciaPanelu({ zdjecia, maks, onZmiana, onCzeka, onBlad }) {
    const [czeka, setCzeka] = useState(false);

    const dodaj = async (pliki) => {
        if (pliki.length === 0) return;
        onBlad(pliki.length > maks - zdjecia.length ? `Można dodać najwyżej ${maks} zdjęć. Reszta została pominięta.` : '');
        setCzeka(true);
        onCzeka(1);
        const gotowe = [];
        for (const plik of pliki.slice(0, maks - zdjecia.length)) {
            try {
                gotowe.push(nowe(await przygotujZdjecie(plik)));
            } catch (err) {
                onBlad(err.message);
            }
        }
        onZmiana((teraz) => [...teraz, ...gotowe].slice(0, maks));
        setCzeka(false);
        onCzeka(-1);
    };

    return (
        <div>
            <div className="grid grid-cols-3 gap-3" aria-busy={czeka}>
                {zdjecia.map((zdjecie, i) => (
                    <div key={zdjecie.klucz} className="relative aspect-square">
                        <button
                            type="button"
                            disabled={i === 0}
                            onClick={() => onZmiana((teraz) => [zdjecie, ...teraz.filter((z) => z !== zdjecie)])}
                            aria-label={i === 0 ? 'Zdjęcie główne' : `Ustaw zdjęcie ${i + 1} jako główne`}
                            className={`block w-full h-full rounded-xl overflow-hidden ${i === 0 ? 'ring-3 ring-blue-600' : 'ring-1 ring-slate-300'}`}
                        >
                            <Image src={zdjecie.podglad} alt="" width={300} height={300} className="w-full h-full object-cover" />
                        </button>
                        {i === 0 && <span className="absolute left-1.5 bottom-1.5 bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-md pointer-events-none">Główne</span>}
                        <button
                            type="button"
                            onClick={() => onZmiana((teraz) => teraz.filter((z) => z !== zdjecie))}
                            aria-label={`Usuń zdjęcie ${i + 1}`}
                            className="absolute -top-2 -right-2 w-11 h-11 flex items-center justify-center"
                        >
                            <span className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-900 text-white shadow-md">
                                <Ikona nazwa="zamknij" className="w-4 h-4" />
                            </span>
                        </button>
                    </div>
                ))}
                {zdjecia.length < maks && (
                    <PrzyciskAparatu
                        wiele
                        zajety={czeka}
                        etykieta={czeka ? 'Chwila…' : 'Dodaj zdjęcia'}
                        onPliki={dodaj}
                        className={zdjecia.length === 0 ? 'col-span-3 h-36' : 'aspect-square'}
                    />
                )}
            </div>
            <p className="mt-2 text-sm text-slate-600">
                {zdjecia.length > 1 ? 'Dotknij zdjęcia, żeby ustawić je jako główne.' : `Od 1 do ${maks} zdjęć. Najlepiej w dobrym świetle, na jasnym tle.`}
            </p>
        </div>
    );
}

// Jedno zdjęcie (przed albo po)
export function JednoZdjecie({ etykieta, zdjecie, onZmiana, onCzeka, onBlad }) {
    const [czeka, setCzeka] = useState(false);

    const wybierz = async ([plik]) => {
        if (!plik) return;
        onBlad('');
        setCzeka(true);
        onCzeka(1);
        try {
            onZmiana(nowe(await przygotujZdjecie(plik)));
        } catch (err) {
            onBlad(err.message);
        } finally {
            setCzeka(false);
            onCzeka(-1);
        }
    };

    return (
        <div>
            <p className="font-semibold text-slate-900 mb-1.5">{etykieta}</p>
            {zdjecie ? (
                <>
                    <Image src={zdjecie.podglad} alt={`Zdjęcie: ${etykieta}`} width={400} height={300} className="w-full aspect-4/3 object-cover rounded-xl ring-1 ring-slate-300" />
                    <label className="mt-1 flex items-center justify-center min-h-11 text-blue-700 font-semibold underline cursor-pointer">
                        {czeka ? 'Chwila…' : 'Zmień'}
                        <input type="file" accept="image/*" disabled={czeka} className="sr-only" onChange={(e) => wybierz([...e.target.files])} />
                    </label>
                </>
            ) : (
                <PrzyciskAparatu etykieta={czeka ? 'Chwila…' : 'Dodaj zdjęcie'} zajety={czeka} onPliki={wybierz} className="aspect-4/3" />
            )}
        </div>
    );
}
