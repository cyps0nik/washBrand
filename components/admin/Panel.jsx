"use client";

import { useCallback, useEffect, useState } from 'react';
import { firma } from '../../data/content';
import { api } from '../../lib/apiPanelu';
import { useHash } from '../../lib/useHash';
import CenyPanel from './CenyPanel';
import GaleriaPanel from './GaleriaPanel';
import Logowanie from './Logowanie';
import ProduktyPanel from './ProduktyPanel';
import StatystykiPanel from './StatystykiPanel';
import ZapytaniaPanel from './ZapytaniaPanel';
import { Blad, Ikona, klasaPrzycisku } from './wspolne';

const ZAKLADKI = [
    { id: 'produkty', nazwa: 'Produkty', Widok: ProduktyPanel },
    { id: 'galeria', nazwa: 'Galeria', Widok: GaleriaPanel },
    { id: 'ceny', nazwa: 'Ceny', Widok: CenyPanel },
    { id: 'zapytania', nazwa: 'Zapytania', Widok: ZapytaniaPanel },
    { id: 'statystyki', nazwa: 'Statystyki', Widok: StatystykiPanel },
];

// Aktualny ekran jest w adresie, np. #produkty/nowy albo #produkty/kategorie/nowa
const useEkran = () => {
    const [zakladka, wybrany, szczegol] = useHash().split('/');
    return { zakladka: ZAKLADKI.find((z) => z.id === zakladka) || ZAKLADKI[0], wybrany, szczegol };
};

export default function Panel() {
    const [stan, setStan] = useState(null);
    const [status, setStatus] = useState('laduje'); // laduje | logowanie | gotowe | blad
    const [blad, setBlad] = useState('');
    const [komunikat, setKomunikat] = useState(null); // { tekst, gdzie }: widoczny tylko na swojej zakładce
    const { zakladka, wybrany, szczegol } = useEkran();

    // Wygasłe logowanie z dowolnego miejsca panelu prowadzi do ekranu z hasłem
    const naBladApi = useCallback((err) => {
        if (err.status === 401) setStatus('logowanie');
    }, []);

    const wczytaj = useCallback(async () => {
        try {
            setStan(await api('GET', 'stan'));
            setStatus('gotowe');
        } catch (err) {
            if (err.status === 401) {
                setStatus('logowanie');
            } else {
                setBlad(err.message);
                setStatus((poprzedni) => (poprzedni === 'gotowe' ? poprzedni : 'blad'));
            }
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- stan zmienia się dopiero po odpowiedzi serwera
        wczytaj();
        // Powrót do otwartego panelu pokazuje nowe zapytania bez odświeżania strony
        const naPowrot = () => document.visibilityState === 'visible' && wczytaj();
        document.addEventListener('visibilitychange', naPowrot);
        return () => document.removeEventListener('visibilitychange', naPowrot);
    }, [wczytaj]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [zakladka, wybrany, szczegol]);

    // Wejście w „Zapytania" pobiera najnowsze, także gdy panel jest długo otwarty
    const zapytaniaOtwarte = zakladka.id === 'zapytania';
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- jak wyżej
        if (zapytaniaOtwarte) wczytaj();
    }, [zapytaniaOtwarte, wczytaj]);

    // Wiadomości z public/panel-sw.js: przyszło zapytanie albo ktoś dotknął powiadomienia
    useEffect(() => {
        const praca = navigator.serviceWorker;
        if (!praca) return;
        const naWiadomosc = ({ data }) => {
            if (data === 'pokaz-zapytania') window.location.hash = 'zapytania';
            wczytaj();
        };
        praca.addEventListener('message', naWiadomosc);
        return () => praca.removeEventListener('message', naWiadomosc);
    }, [wczytaj]);

    useEffect(() => {
        if (!komunikat) return;
        const czasomierz = setTimeout(() => setKomunikat(null), 5000);
        return () => clearTimeout(czasomierz);
    }, [komunikat]);

    const wyloguj = async () => {
        await api('POST', 'wylogowanie').catch(() => {});
        setStan(null);
        setStatus('logowanie');
    };

    if (status === 'logowanie') return <Logowanie onZalogowano={wczytaj} />;

    if (!stan) {
        return (
            <div className="max-w-md mx-auto px-4 py-20 text-center text-slate-700">
                {status === 'blad' ? (
                    <div className="space-y-4">
                        <Blad>{blad}</Blad>
                        <button type="button" onClick={wczytaj} className={klasaPrzycisku.glowny}>Spróbuj ponownie</button>
                    </div>
                ) : 'Wczytuję…'}
            </div>
        );
    }

    const noweZapytania = stan.zapytania.filter((z) => !z.zalatwione).length;

    return (
        <>
            <header className="bg-slate-900 text-white">
                <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
                    <span className="font-bold">{firma.nazwa}</span>
                    <span className="flex gap-1 text-sm">
                        <a href="/" target="_blank" rel="noopener" className="inline-flex items-center min-h-11 px-3 text-slate-200 hover:text-white underline underline-offset-2">Zobacz stronę</a>
                        <button type="button" onClick={wyloguj} className="min-h-11 px-3 text-slate-200 hover:text-white underline underline-offset-2">Wyloguj</button>
                    </span>
                </div>
            </header>

            <nav aria-label="Panel" className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)] md:static md:border-t-0 md:border-b">
                <ul className="max-w-2xl mx-auto grid grid-cols-5">
                    {ZAKLADKI.map(({ id, nazwa }) => (
                        <li key={id}>
                            <a
                                href={`#${id}`}
                                aria-current={id === zakladka.id ? 'page' : undefined}
                                className="relative flex flex-col items-center justify-center gap-0.5 h-16 text-[0.68rem] min-[22rem]:text-xs min-[26rem]:text-sm font-semibold text-slate-600 aria-[current]:text-blue-700"
                            >
                                <Ikona nazwa={id} />
                                {nazwa}
                                {id === 'zapytania' && noweZapytania > 0 && (
                                    <span className="absolute top-1.5 left-1/2 ml-2 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-red-600 text-white text-xs font-bold">
                                        {noweZapytania}<span className="sr-only"> nowych</span>
                                    </span>
                                )}
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>

            <main className="max-w-2xl mx-auto px-4 pt-6 pb-28 md:pb-12">
                <zakladka.Widok {...stan} wybrany={wybrany} szczegol={szczegol} onStan={setStan} onKomunikat={(tekst) => setKomunikat({ tekst, gdzie: zakladka.id })} onBladApi={naBladApi} />
            </main>

            <div role="status" className="fixed inset-x-4 bottom-20 md:bottom-6 z-30 flex justify-center pointer-events-none">
                {komunikat?.gdzie === zakladka.id && <p className="bg-slate-900 text-white font-semibold px-5 py-3 rounded-xl shadow-lg">{komunikat.tekst}</p>}
            </div>
        </>
    );
}
