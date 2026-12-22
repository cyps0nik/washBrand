"use client";

import { useState } from 'react';
import { kalkulator, uslugi } from '../../data/content';
import { api } from '../../lib/apiPanelu';
import { brutto, kwota, naGrosze } from '../../lib/cena';
import { Blad, klasaPola, klasaPrzycisku } from './wspolne';

export default function CenyPanel({ stawki, onStan, onKomunikat, onBladApi }) {
    const naTeksty = (s) => Object.fromEntries(Object.entries(s).map(([id, zl]) => [id, kwota(Math.round(zl * 100))]));
    const [ceny, setCeny] = useState(() => naTeksty(stawki));
    const [blad, setBlad] = useState('');
    const [trwa, setTrwa] = useState(false);

    const pozycje = kalkulator.suwaki.filter((suwak) => suwak.id in stawki);
    const zmienione = pozycje.filter(({ id }) => naGrosze(ceny[id]) !== Math.round(stawki[id] * 100));

    const zapisz = async (e) => {
        e.preventDefault();
        const zla = pozycje.find(({ id }) => !naGrosze(ceny[id]));
        if (zla) {
            setBlad(`Popraw cenę: ${zla.nazwa}. Wpisz np. 8 albo 8,50.`);
            return;
        }
        setBlad('');
        setTrwa(true);
        try {
            const stan = await api('PUT', 'ceny', Object.fromEntries(zmienione.map(({ id }) => [id, naGrosze(ceny[id])])));
            setCeny(naTeksty(stan.stawki));
            onStan(stan);
            onKomunikat('Zapisano. Nowe ceny są już na stronie i w kalkulatorze.');
        } catch (err) {
            setBlad(err.message);
            onBladApi(err);
        } finally {
            setTrwa(false);
        }
    };

    return (
        <form onSubmit={zapisz} noValidate>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Ceny usług</h1>
            <p className="text-slate-700 mb-5">Wpisz ceny <strong>netto</strong>. VAT {kalkulator.vatProcent}% strona doliczy sama.</p>

            <div className="bg-white rounded-2xl p-5">
                <div className="divide-y divide-slate-200 -my-5">
                    {pozycje.map(({ id, jednostka }) => {
                        const grosze = naGrosze(ceny[id]);
                        return (
                            <div key={id} className="py-5">
                                <label htmlFor={`cena-${id}`} className="block font-semibold text-slate-900 mb-1.5">{uslugi.find((u) => u.id === id).nazwa}</label>
                                <div className="flex items-center gap-3">
                                    <input
                                        id={`cena-${id}`}
                                        value={ceny[id]}
                                        onChange={(e) => setCeny({ ...ceny, [id]: e.target.value })}
                                        onFocus={(e) => e.target.select()}
                                        inputMode="decimal"
                                        maxLength={10}
                                        autoComplete="off"
                                        aria-describedby={`brutto-${id}`}
                                        className={`${klasaPola} max-w-32 text-right font-bold text-lg`}
                                    />
                                    <span className="text-slate-700">zł/{jednostka} netto</span>
                                </div>
                                <p id={`brutto-${id}`} className="mt-1.5 text-sm text-slate-600">
                                    {grosze ? `Klient zobaczy: od ${kwota(brutto(grosze))} zł/${jednostka} brutto` : 'Wpisz cenę, np. 8 albo 8,50'}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="mt-5 space-y-4">
                <Blad>{blad}</Blad>
                <button type="submit" disabled={trwa || zmienione.length === 0} className={`${klasaPrzycisku.glowny} w-full`}>
                    {trwa ? 'Zapisuję…' : 'Zapisz ceny'}
                </button>
            </div>
        </form>
    );
}
