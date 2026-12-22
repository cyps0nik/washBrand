"use client";

import { useEffect, useState } from 'react';
import { stawki as stawkiStartowe, firma, kalkulator } from '../data/content';
import { useDaneStrony } from '../lib/daneStrony';
import { brutto, kwota } from '../lib/cena';
import { kontener, naglowek, przyciskCichy, przyciskGlowny } from './klasy';

// Pokazujemy tylko suwaki, dla których jest stawka w `stawki`
const suwaki = kalkulator.suwaki.filter((suwak) => typeof stawkiStartowe[suwak.id] === 'number');

// Górna granica pola liczbowego – chroni przed przypadkowym wpisaniem absurdalnej liczby
const LIMIT_POLA = 99999;

// Pole liczbowe może być chwilowo puste (w trakcie wpisywania), wtedy liczymy jak 0
const naLiczbe = (wartosc) => Number(wartosc) || 0;

export default function KalkulatorWyceny() {
    const { stawki } = useDaneStrony(); // stawki netto z panelu

    // Wartości trzymamy jako tekst, żeby dało się swobodnie wpisywać w pole liczbowe
    const [metraze, setMetraze] = useState(() =>
        Object.fromEntries(suwaki.map((suwak) => [suwak.id, String(suwak.start ?? 0)]))
    );

    // Usługa wybrana przyciskiem „Wyceń" na karcie usługi (podświetlana przez chwilę)
    const [wybrana, setWybrana] = useState(null);

    useEffect(() => {
        // Uslugi wysyłają zdarzenie „kalkulator:wybierz" z id usługi
        const wybierz = (e) => {
            const id = e.detail;
            const pole = document.getElementById(`pole-${id}`);
            if (!pole) return;
            const bezRuchu = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            document.getElementById(`wiersz-${id}`)?.scrollIntoView({ behavior: bezRuchu ? 'auto' : 'smooth', block: 'center' });
            pole.focus({ preventScroll: true });
            setWybrana(id);
        };
        window.addEventListener('kalkulator:wybierz', wybierz);
        return () => window.removeEventListener('kalkulator:wybierz', wybierz);
    }, []);

    useEffect(() => {
        if (!wybrana) return;
        const czasomierz = setTimeout(() => setWybrana(null), 2500);
        return () => clearTimeout(czasomierz);
    }, [wybrana]);

    const ustaw = (id, wartosc) => setMetraze((poprzednie) => ({ ...poprzednie, [id]: wartosc }));

    const zPola = (id, tekst) => {
        // Zostawiamy tylko cyfry; pusty tekst jest dozwolony w trakcie wpisywania
        const cyfry = tekst.replace(/\D/g, '');
        ustaw(id, cyfry === '' ? '' : String(Math.min(Number(cyfry), LIMIT_POLA)));
    };

    // Liczymy w groszach, żeby stawki typu 8,50 zł nie dawały błędów zaokrągleń
    const sumaGrosze = suwaki.reduce((razem, suwak) => razem + naLiczbe(metraze[suwak.id]) * Math.round(stawki[suwak.id] * 100), 0);
    const zlote = (grosze) => kwota(Math.round(grosze / 100) * 100); // pełne złote z odstępem tysięcy: „1 299”
    const sumaBrutto = zlote(brutto(sumaGrosze));

    const wybrane = suwaki.filter((suwak) => naLiczbe(metraze[suwak.id]) > 0);
    const opisMetrazu = wybrane.map((suwak) => `${suwak.nazwa} ${naLiczbe(metraze[suwak.id])} ${suwak.jednostka}`).join(', ');

    const buildWhatsAppMsg = () => {
        const text = `${kalkulator.wiadomoscWhatsApp} ${opisMetrazu || '-'}, ${kalkulator.podpisWFormularzu}: ok. ${sumaBrutto} zł.`;
        return `https://wa.me/${firma.telefon.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
    };

    // Przekazuje metraż do formularza wyceny (FormularzWyceny nasłuchuje tego zdarzenia)
    const przekazDoFormularza = () => {
        if (!opisMetrazu) return;
        const tekst = `${opisMetrazu} (${kalkulator.podpisWFormularzu}: ok. ${sumaBrutto} zł)`;
        window.dispatchEvent(new CustomEvent('kalkulator:metraz', { detail: tekst }));
    };

    return (
        <section id="kalkulator" className="py-16 lg:py-20 bg-kostka">
            <div className={kontener}>
                <h2 className={naglowek}>{kalkulator.naglowek}</h2>
                <p className="mt-3 text-lg text-grafit-jasny">{kalkulator.opis}</p>

                <div className="mt-8 grid lg:grid-cols-[1.7fr_1fr] rounded-xl overflow-hidden border border-fuga bg-white">
                    <div className="p-5 sm:p-8 space-y-7">
                        {suwaki.map((suwak) => {
                            const wartosc = naLiczbe(metraze[suwak.id]);
                            return (
                                <div
                                    key={suwak.id}
                                    id={`wiersz-${suwak.id}`}
                                    className={`-m-3 p-3 rounded-lg transition-colors duration-500 ${wybrana === suwak.id ? 'bg-woda-jasna' : ''}`}
                                >
                                    <div className="flex justify-between items-center gap-4">
                                        <label htmlFor={`suwak-${suwak.id}`}>
                                            <span className="block text-lg font-medium text-grafit">{suwak.nazwa}</span>
                                            <span className="block text-grafit-jasny">
                                                {kwota(Math.round(stawki[suwak.id] * 100))} zł/{suwak.jednostka} {kalkulator.podpisStawki}
                                            </span>
                                        </label>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <input
                                                id={`pole-${suwak.id}`}
                                                type="text"
                                                inputMode="numeric"
                                                aria-label={`${suwak.nazwa} – ${suwak.opisPola}`}
                                                value={metraze[suwak.id]}
                                                onChange={(e) => zPola(suwak.id, e.target.value)}
                                                onBlur={() => ustaw(suwak.id, String(wartosc))}
                                                onFocus={(e) => e.target.select()}
                                                className="w-20 min-h-12 px-2 text-right text-lg font-semibold rounded-lg border border-slate-400 focus:ring-2 focus:ring-woda focus:border-woda outline-none"
                                            />
                                            <span className="w-8 text-grafit-jasny">{suwak.jednostka}</span>
                                        </div>
                                    </div>
                                    <input
                                        id={`suwak-${suwak.id}`}
                                        type="range"
                                        min="0"
                                        max={suwak.max}
                                        step={suwak.krok}
                                        value={Math.min(wartosc, suwak.max)}
                                        onChange={(e) => ustaw(suwak.id, e.target.value)}
                                        className="w-full h-11 mt-1 accent-woda cursor-pointer"
                                    />
                                    {wartosc > suwak.max && (
                                        <p className="font-medium text-grafit">
                                            Powyżej {suwak.max} {suwak.jednostka} – {kalkulator.ponadMax}
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Podsumowanie */}
                    <div className="p-5 sm:p-8 bg-grafit text-white flex flex-col">
                        <p>{kalkulator.podpisSumy}</p>
                        <p className="mt-1 text-4xl xl:text-5xl font-bold" data-suma>{sumaGrosze > 0 ? `ok. ${sumaBrutto} zł` : '0 zł'}</p>
                        <p className="mt-2 min-h-6 text-slate-300">
                            {sumaGrosze > 0 && <>ok. {zlote(sumaGrosze)} zł {kalkulator.podpisNetto} {kalkulator.vatProcent}%</>}
                        </p>
                        <div className="mt-7 lg:mt-auto lg:pt-8 flex flex-col sm:flex-row lg:flex-col gap-3">
                            <a href="#formularz" onClick={przekazDoFormularza} className={`${przyciskGlowny} focus-visible:outline-white`}>
                                {kalkulator.przyciskFormularz}
                            </a>
                            {kalkulator.pokazWhatsApp && (
                                <a href={buildWhatsAppMsg()} target="_blank" rel="noopener noreferrer" className={`${przyciskCichy} !border-white focus-visible:outline-white`}>
                                    {kalkulator.przyciskWhatsApp}
                                </a>
                            )}
                        </div>
                        {kalkulator.pokazWhatsApp && <p className="mt-4 text-slate-300">{kalkulator.dopisekWhatsApp}</p>}
                    </div>
                </div>
            </div>
        </section>
    );
}
