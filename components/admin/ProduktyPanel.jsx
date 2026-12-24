"use client";

import Image from 'next/image';
import { useState } from 'react';
import { adresMiniatury } from '../../lib/daneStrony';
import { api } from '../../lib/apiPanelu';
import { kwota, naGrosze } from '../../lib/cena';
import { Blad, Ikona, NaglowekEdycji, Pole, Potwierdzenie, Przelacznik, klasaPola, klasaPrzycisku } from './wspolne';
import KategoriePanel from './KategoriePanel';
import { ZdjeciaPanelu, wyslijZdjecia, zapisane } from './WyborZdjec';

const MAKS_ZDJEC = 5;
const NOWA = 'nowa'; // pozycja „Nowa kategoria…” na liście wyboru

export default function ProduktyPanel({ produkty, kategorie, wybrany, szczegol, onStan, onKomunikat, onBladApi }) {
    if (wybrany === 'kategorie') {
        return <KategoriePanel kategorie={kategorie} produkty={produkty} wybrana={szczegol} onStan={onStan} onKomunikat={onKomunikat} onBladApi={onBladApi} />;
    }
    if (wybrany) {
        const produkt = produkty.find((p) => p.id === wybrany);
        if (produkt || wybrany === 'nowy') {
            return <EdycjaProduktu key={wybrany} produkt={produkt} kategorie={kategorie} onStan={onStan} onKomunikat={onKomunikat} onBladApi={onBladApi} />;
        }
    }

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 mb-5">
                <h1 className="text-2xl font-bold text-slate-900">Produkty</h1>
                <span className="flex gap-2">
                    <a href="#produkty/kategorie" className={`${klasaPrzycisku.zwykly} !px-4`}>Kategorie</a>
                    <a href="#produkty/nowy" className={`${klasaPrzycisku.glowny} !px-4`}><Ikona nazwa="plus" className="w-5 h-5" />Dodaj</a>
                </span>
            </div>

            {produkty.length === 0 ? (
                <p className="bg-white rounded-2xl p-6 text-slate-700">
                    Nie ma jeszcze żadnych produktów. Gdy dodasz pierwszy, w menu strony pojawi się pozycja „Produkty”.
                </p>
            ) : (
                <ul className="bg-white rounded-2xl divide-y divide-slate-200 overflow-hidden">
                    {produkty.map((produkt) => (
                        <li key={produkt.id}>
                            <a href={`#produkty/${produkt.id}`} className="flex items-center gap-4 p-3 hover:bg-slate-50">
                                <Image src={adresMiniatury(produkt.zdjecia[0])} alt="" width={72} height={72} className={`w-18 h-18 shrink-0 rounded-lg object-cover bg-slate-100 ${produkt.ukryty ? 'opacity-50' : ''}`} />
                                <span className="min-w-0 flex-grow">
                                    <span className="block font-semibold text-slate-900 leading-snug line-clamp-2 break-words">{produkt.nazwa}</span>
                                    {produkt.kategoria && <span className="block text-sm text-slate-600 break-words">{kategorie?.find((k) => k.id === produkt.kategoria)?.nazwa}</span>}
                                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
                                        <span className="font-bold text-blue-700">{kwota(produkt.cena)} zł</span>
                                        {produkt.ukryty && <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-200 text-slate-700">Ukryty</span>}
                                        {!produkt.dostepny && <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">Chwilowo brak</span>}
                                    </span>
                                </span>
                                <Ikona nazwa="wstecz" className="w-5 h-5 rotate-180 text-slate-400" />
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}

function EdycjaProduktu({ produkt, kategorie, onStan, onKomunikat, onBladApi }) {
    const [zdjecia, setZdjecia] = useState(() => (produkt ? produkt.zdjecia.map(zapisane) : []));
    const [nazwa, setNazwa] = useState(produkt?.nazwa ?? '');
    const [cena, setCena] = useState(produkt ? kwota(produkt.cena) : '');
    const [opis, setOpis] = useState(produkt?.opis ?? '');
    const [kategoria, setKategoria] = useState(() => (kategorie?.some((k) => k.id === produkt?.kategoria) ? produkt.kategoria : ''));
    const [nowaKategoria, setNowaKategoria] = useState('');
    const [dostepny, setDostepny] = useState(produkt?.dostepny ?? true);
    const [widoczny, setWidoczny] = useState(produkt ? !produkt.ukryty : true);
    const [blad, setBlad] = useState('');
    const [trwa, setTrwa] = useState(''); // napis na przycisku w trakcie zapisu
    const [usuwanie, setUsuwanie] = useState(false);
    const [wczytywane, setWczytywane] = useState(0); // ile wyborów zdjęć jest właśnie zmniejszanych

    const wykonaj = async (akcja, komunikat) => {
        setBlad('');
        try {
            onStan(await akcja());
            onKomunikat(komunikat);
            window.location.hash = 'produkty';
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
        const grosze = naGrosze(cena);
        if (zdjecia.length === 0) return setBlad('Dodaj co najmniej jedno zdjęcie.');
        if (!nazwa.trim()) return setBlad('Podaj nazwę produktu.');
        if (!grosze) return setBlad('Podaj poprawną cenę, np. 89 albo 89,50.');
        if (kategoria === NOWA && !nowaKategoria.trim()) return setBlad('Wpisz nazwę nowej kategorii albo wybierz „Bez kategorii”.');
        setTrwa('Zapisuję…');
        return wykonaj(async () => {
            const grupa = kategoria === NOWA ? { nowaKategoria } : { kategoria };
            const dane = { ...(kategorie && grupa), nazwa, opis, cena: grosze, dostepny, ukryty: !widoczny, zdjecia: await wyslijZdjecia(zdjecia, setTrwa, { miniatury: true }) };
            return produkt ? api('PUT', `produkty/${produkt.id}`, dane) : api('POST', 'produkty', dane);
        }, widoczny ? 'Zapisano. Produkt jest już na stronie.' : 'Zapisano. Produkt jest ukryty.');
    };

    const usun = () => {
        setTrwa('Usuwam…');
        return wykonaj(() => api('DELETE', `produkty/${produkt.id}`), 'Produkt usunięty.');
    };

    return (
        <form onSubmit={zapisz} noValidate>
            <NaglowekEdycji tytul={produkt ? 'Zmień produkt' : 'Nowy produkt'} powrot="#produkty" />

            <div className="bg-white rounded-2xl p-5 space-y-6">
                <div>
                    <p className="font-semibold text-slate-900 mb-1.5">Zdjęcia</p>
                    <ZdjeciaPanelu zdjecia={zdjecia} maks={MAKS_ZDJEC} onZmiana={setZdjecia} onCzeka={(ile) => setWczytywane((n) => n + ile)} onBlad={setBlad} />
                </div>
                <Pole id="produkt-nazwa" etykieta="Nazwa">
                    <input id="produkt-nazwa" value={nazwa} onChange={(e) => setNazwa(e.target.value)} maxLength={120} placeholder="np. Impregnat do kostki 5 l" className={klasaPola} />
                </Pole>
                <Pole id="produkt-cena" etykieta="Cena w zł" podpowiedz="Cena brutto, czyli tyle, ile zapłaci klient.">
                    <input id="produkt-cena" value={cena} onChange={(e) => setCena(e.target.value)} inputMode="decimal" maxLength={12} autoComplete="off" placeholder="np. 89 albo 89,50" className={klasaPola} />
                </Pole>
                {kategorie && (
                    <div className="space-y-3">
                        <Pole id="produkt-kategoria" etykieta="Kategoria">
                            <select id="produkt-kategoria" value={kategoria} onChange={(e) => setKategoria(e.target.value)} className={klasaPola}>
                                <option value="">Bez kategorii</option>
                                {kategorie.map((k) => <option key={k.id} value={k.id}>{k.nazwa}</option>)}
                                <option value={NOWA}>+ Nowa kategoria…</option>
                            </select>
                        </Pole>
                        {kategoria === NOWA && (
                            <Pole id="produkt-nowa-kategoria" etykieta="Nazwa nowej kategorii">
                                <input id="produkt-nowa-kategoria" value={nowaKategoria} onChange={(e) => setNowaKategoria(e.target.value)} maxLength={40} autoComplete="off" autoFocus placeholder="np. Narzędzia" className={klasaPola} />
                            </Pole>
                        )}
                    </div>
                )}
                <Pole id="produkt-opis" etykieta="Opis" podpowiedz="Do czego służy, pojemność, jak używać, ważne ostrzeżenia z etykiety.">
                    <textarea id="produkt-opis" value={opis} onChange={(e) => setOpis(e.target.value)} maxLength={2000} rows={6} className={klasaPola} />
                </Pole>
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                    <Przelacznik etykieta="Dostępny" opis="Wyłącz, gdy chwilowo go nie masz." wlaczony={dostepny} onZmiana={setDostepny} />
                    <Przelacznik etykieta="Widoczny na stronie" opis="Wyłącz, żeby schować bez usuwania." wlaczony={widoczny} onZmiana={setWidoczny} />
                </div>
                <Blad>{blad}</Blad>
                <div className="flex flex-col sm:flex-row-reverse gap-3">
                    <button type="submit" disabled={Boolean(trwa) || wczytywane > 0} className={`${klasaPrzycisku.glowny} sm:flex-1`}>
                        {trwa || (wczytywane > 0 && 'Wczytuję zdjęcia…') || (produkt ? 'Zapisz zmiany' : 'Dodaj produkt')}
                    </button>
                    {produkt && <button type="button" disabled={Boolean(trwa)} onClick={() => setUsuwanie(true)} className={klasaPrzycisku.usun}>Usuń produkt</button>}
                </div>
            </div>

            {usuwanie && (
                <Potwierdzenie
                    tytul={`Usunąć „${produkt.nazwa}”?`}
                    opis="Produkt i jego zdjęcia znikną na stałe. Jeśli chcesz go tylko schować, wyłącz „Widoczny na stronie”."
                    trwa={Boolean(trwa)}
                    onTak={usun}
                    onNie={() => setUsuwanie(false)}
                />
            )}
        </form>
    );
}
