"use client";

import { useState } from 'react';
import { api } from '../../lib/apiPanelu';
import Powiadomienia, { usePowiadomienia } from './Powiadomienia';
import { Blad, Ikona, Potwierdzenie, klasaPrzycisku } from './wspolne';

const data = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

export default function ZapytaniaPanel({ zapytania, onStan, onKomunikat, onBladApi }) {
    const [blad, setBlad] = useState('');
    const [trwa, setTrwa] = useState(false);
    const [doUsuniecia, setDoUsuniecia] = useState(null);
    const { naPoczatku, ...powiadomienia } = usePowiadomienia();
    const kartaPowiadomien = <Powiadomienia {...powiadomienia} onKomunikat={onKomunikat} onBladApi={onBladApi} />;

    const wykonaj = async (akcja, komunikat) => {
        setBlad('');
        setTrwa(true);
        try {
            onStan(await akcja());
            if (komunikat) onKomunikat(komunikat);
        } catch (err) {
            setBlad(err.message);
            onBladApi(err);
        } finally {
            setTrwa(false);
            setDoUsuniecia(null);
        }
    };

    return (
        <>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Zapytania</h1>
            <p className="text-slate-700 mb-5">Wiadomości z formularzy na stronie. Po 2 miesiącach znikają same.</p>
            {/* Włączone powiadomienia nie zasłaniają listy: karta schodzi na dół */}
            <div className="mb-4 empty:hidden">{naPoczatku !== 'wlaczone' && kartaPowiadomien}</div>
            <div className="mb-4 empty:hidden"><Blad>{blad}</Blad></div>

            {zapytania.length === 0 ? (
                <p className="bg-white rounded-2xl p-6 text-slate-700">Nie ma jeszcze żadnych zapytań.</p>
            ) : (
                <ul className="space-y-4">
                    {zapytania.map((z) => (
                        <li key={z.id} className={`rounded-2xl p-5 ${z.zalatwione ? 'bg-slate-50 border border-slate-200' : 'bg-white'}`}>
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h2 className="font-bold text-lg text-slate-900 break-words">{z.produkt || 'Wycena usługi'}</h2>
                                <time dateTime={new Date(z.utworzono).toISOString()} className="text-sm text-slate-600">{data.format(z.utworzono)}</time>
                            </div>
                            <p className="text-slate-700 break-words">{[z.imie, z.miejscowosc].filter(Boolean).join(', ') || 'Bez imienia'}</p>
                            {z.metraz && <p className="mt-2 text-slate-900 break-words">{z.metraz}</p>}
                            {z.opis && <p className="mt-2 text-slate-900 whitespace-pre-line break-words">{z.opis}</p>}

                            <a href={`tel:${z.telefon.replace(/[^\d+]/g, '')}`} className={`${z.zalatwione ? klasaPrzycisku.zwykly : klasaPrzycisku.glowny} w-full mt-4`}>
                                <Ikona nazwa="telefon" className="w-5 h-5" />{z.telefon}
                            </a>
                            <div className="flex justify-between gap-3 mt-2">
                                <button type="button" disabled={trwa} onClick={() => wykonaj(() => api('PUT', `zapytania/${z.id}`, { zalatwione: !z.zalatwione }))} className="min-h-11 px-1 font-semibold text-blue-700 underline disabled:opacity-50">
                                    {z.zalatwione ? 'Oznacz jako nowe' : 'Oznacz jako załatwione'}
                                </button>
                                <button type="button" disabled={trwa} onClick={() => setDoUsuniecia(z)} className="min-h-11 px-1 font-semibold text-red-700 underline disabled:opacity-50">Usuń</button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <div className="mt-6 empty:hidden">{naPoczatku === 'wlaczone' && kartaPowiadomien}</div>

            {doUsuniecia && (
                <Potwierdzenie
                    tytul="Usunąć to zapytanie?"
                    opis={`Numer ${doUsuniecia.telefon} i treść wiadomości znikną na stałe.`}
                    trwa={trwa}
                    onTak={() => wykonaj(() => api('DELETE', `zapytania/${doUsuniecia.id}`), 'Zapytanie usunięte.')}
                    onNie={() => setDoUsuniecia(null)}
                />
            )}
        </>
    );
}
