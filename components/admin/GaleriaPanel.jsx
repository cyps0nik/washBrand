"use client";

import Image from 'next/image';
import { useState } from 'react';
import { adresZdjecia } from '../../lib/daneStrony';
import { api } from '../../lib/apiPanelu';
import { Blad, Ikona, NaglowekEdycji, Pole, Potwierdzenie, klasaPola, klasaPrzycisku } from './wspolne';
import { JednoZdjecie, wyslijZdjecia, zapisane } from './WyborZdjec';

export default function GaleriaPanel({ galeria, wybrany, onStan, onKomunikat, onBladApi }) {
    if (wybrany) {
        const realizacja = galeria.find((g) => g.id === wybrany);
        if (realizacja || wybrany === 'nowy') {
            return <EdycjaRealizacji key={wybrany} realizacja={realizacja} onStan={onStan} onKomunikat={onKomunikat} onBladApi={onBladApi} />;
        }
    }

    return (
        <>
            <div className="flex items-center justify-between gap-4 mb-5">
                <h1 className="text-2xl font-bold text-slate-900">Zdjęcia przed i po</h1>
                <a href="#galeria/nowy" className={klasaPrzycisku.glowny}><Ikona nazwa="plus" className="w-5 h-5" />Dodaj</a>
            </div>

            {galeria.length === 0 ? (
                <p className="bg-white rounded-2xl p-6 text-slate-700">
                    Nie ma jeszcze zdjęć. Gdy dodasz pierwszą parę, na stronie głównej pojawi się sekcja „Nasze realizacje”.
                </p>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2">
                    {galeria.map((g) => (
                        <li key={g.id}>
                            <a href={`#galeria/${g.id}`} className="block bg-white rounded-2xl p-3 hover:bg-slate-50">
                                <span className="grid grid-cols-2 gap-2">
                                    {[['Przed', g.przed], ['Po', g.po]].map(([napis, id]) => (
                                        <span key={napis} className="relative block">
                                            <Image src={adresZdjecia(id)} alt="" width={240} height={180} className="w-full aspect-4/3 rounded-lg object-cover bg-slate-100" />
                                            <span className="absolute left-1.5 top-1.5 bg-slate-900/80 text-white text-xs font-bold px-2 py-0.5 rounded-md">{napis}</span>
                                        </span>
                                    ))}
                                </span>
                                <span className="block mt-2 px-1 font-semibold text-slate-900 break-words">{g.tytul}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}

function EdycjaRealizacji({ realizacja, onStan, onKomunikat, onBladApi }) {
    const [przed, setPrzed] = useState(() => (realizacja ? zapisane(realizacja.przed) : null));
    const [po, setPo] = useState(() => (realizacja ? zapisane(realizacja.po) : null));
    const [tytul, setTytul] = useState(realizacja?.tytul ?? '');
    const [blad, setBlad] = useState('');
    const [trwa, setTrwa] = useState('');
    const [usuwanie, setUsuwanie] = useState(false);
    const [wczytywane, setWczytywane] = useState(0); // ile zdjęć jest właśnie zmniejszanych
    const naCzeka = (ile) => setWczytywane((n) => n + ile);

    const wykonaj = async (akcja, komunikat) => {
        setBlad('');
        try {
            onStan(await akcja());
            onKomunikat(komunikat);
            window.location.hash = 'galeria';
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
        if (!przed || !po) return setBlad('Dodaj oba zdjęcia: przed i po.');
        if (!tytul.trim()) return setBlad('Podaj krótki tytuł, np. „Podjazd w Turku”.');
        setTrwa('Zapisuję…');
        return wykonaj(async () => {
            const [idPrzed, idPo] = await wyslijZdjecia([przed, po], setTrwa);
            const dane = { tytul, przed: idPrzed, po: idPo };
            return realizacja ? api('PUT', `galeria/${realizacja.id}`, dane) : api('POST', 'galeria', dane);
        }, 'Zapisano. Zdjęcia są już na stronie.');
    };

    const usun = () => {
        setTrwa('Usuwam…');
        return wykonaj(() => api('DELETE', `galeria/${realizacja.id}`), 'Zdjęcia usunięte.');
    };

    return (
        <form onSubmit={zapisz} noValidate>
            <NaglowekEdycji tytul={realizacja ? 'Zmień zdjęcia' : 'Nowe zdjęcia'} powrot="#galeria" />

            <div className="bg-white rounded-2xl p-5 space-y-6">
                <div>
                    <div className="grid grid-cols-2 gap-4">
                        <JednoZdjecie etykieta="Przed" zdjecie={przed} onZmiana={setPrzed} onCzeka={naCzeka} onBlad={setBlad} />
                        <JednoZdjecie etykieta="Po" zdjecie={po} onZmiana={setPo} onCzeka={naCzeka} onBlad={setBlad} />
                    </div>
                    <p className="mt-2 text-sm text-slate-600">Telefon poziomo, to samo miejsce i kąt. Bez twarzy, tablic rejestracyjnych i numerów domów. Zapytaj właściciela posesji o zgodę.</p>
                </div>
                <Pole id="galeria-tytul" etykieta="Tytuł">
                    <input id="galeria-tytul" value={tytul} onChange={(e) => setTytul(e.target.value)} maxLength={120} placeholder="np. Podjazd z kostki, Turek" className={klasaPola} />
                </Pole>
                <Blad>{blad}</Blad>
                <div className="flex flex-col sm:flex-row-reverse gap-3">
                    <button type="submit" disabled={Boolean(trwa) || wczytywane > 0} className={`${klasaPrzycisku.glowny} sm:flex-1`}>
                        {trwa || (wczytywane > 0 ? 'Wczytuję zdjęcia…' : 'Zapisz')}
                    </button>
                    {realizacja && <button type="button" disabled={Boolean(trwa)} onClick={() => setUsuwanie(true)} className={klasaPrzycisku.usun}>Usuń</button>}
                </div>
            </div>

            {usuwanie && (
                <Potwierdzenie
                    tytul={`Usunąć „${realizacja.tytul}”?`}
                    opis="Oba zdjęcia znikną ze strony na stałe."
                    trwa={Boolean(trwa)}
                    onTak={usun}
                    onNie={() => setUsuwanie(false)}
                />
            )}
        </form>
    );
}
