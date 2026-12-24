"use client";

import { useEffect, useState } from 'react';
import { sprawdzPowiadomienia, wlaczPowiadomienia, wylaczPowiadomienia, wyslijProbne } from '../../lib/powiadomienia';
import { Blad, Przelacznik, klasaPrzycisku } from './wspolne';

// `naPoczatku` to stan z chwili otwarcia ekranu: decyduje, czy karta jest nad listą zapytań, czy pod nią
export function usePowiadomienia() {
    const [stan, setStan] = useState('sprawdzam');
    const [naPoczatku, setNaPoczatku] = useState('sprawdzam');
    useEffect(() => {
        let aktualne = true;
        sprawdzPowiadomienia().catch(() => 'wylaczone').then((wynik) => {
            if (!aktualne) return;
            setStan(wynik);
            setNaPoczatku(wynik);
        });
        return () => { aktualne = false; };
    }, []);
    return { stan, setStan, naPoczatku };
}

const PODPOWIEDZI = {
    brak: 'Ta przeglądarka nie obsługuje powiadomień. Otwórz panel w Chrome na telefonie z Androidem.',
    zablokowane: 'Powiadomienia są zablokowane w przeglądarce. Dotknij ikony obok adresu strony, wybierz „Uprawnienia”, zezwól na powiadomienia i odśwież panel.',
};

export default function Powiadomienia({ stan, setStan, onKomunikat, onBladApi }) {
    const [blad, setBlad] = useState('');
    const [trwa, setTrwa] = useState(false);

    const wykonaj = async (akcja) => {
        setBlad('');
        setTrwa(true);
        try {
            await akcja();
        } catch (err) {
            setBlad(err.message);
            onBladApi(err);
        } finally {
            setTrwa(false);
        }
    };

    if (stan === 'sprawdzam') return null;

    return (
        <section aria-label="Powiadomienia" aria-busy={trwa} className="bg-white rounded-2xl p-5 space-y-3">
            {PODPOWIEDZI[stan] ? (
                <>
                    <h2 className="font-semibold text-slate-900">Powiadomienia na tym telefonie</h2>
                    <p className="text-slate-700">{PODPOWIEDZI[stan]}</p>
                </>
            ) : (
                <Przelacznik
                    etykieta="Powiadomienia na tym telefonie"
                    opis="Telefon odezwie się, gdy ktoś wyśle zapytanie ze strony."
                    wlaczony={stan === 'wlaczone'}
                    zajety={trwa}
                    onZmiana={(wlacz) => wykonaj(async () => {
                        const nowy = await (wlacz ? wlaczPowiadomienia() : wylaczPowiadomienia());
                        setStan(nowy);
                        if (nowy !== 'zablokowane') onKomunikat(nowy === 'wlaczone' ? 'Powiadomienia włączone.' : 'Powiadomienia wyłączone.');
                    })}
                />
            )}
            {stan === 'wlaczone' && (
                <button type="button" disabled={trwa} onClick={() => wykonaj(async () => { await wyslijProbne(); onKomunikat('Wysłane. Za chwilę telefon się odezwie.'); })} className={`${klasaPrzycisku.zwykly} w-full`}>
                    Wyślij próbne powiadomienie
                </button>
            )}
            <Blad>{blad}</Blad>
        </section>
    );
}
