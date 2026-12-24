"use client";

import { LICZONE } from '../../lib/liczone';

const OKRESY = [['tydzien', '7 dni'], ['miesiac', '30 dni'], ['rok', 'Rok']];

export default function StatystykiPanel({ statystyki }) {
    return (
        <>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Statystyki</h1>
            <p className="text-slate-700 mb-5">Co robią klienci na stronie. Jedno wejście na stronę liczy się w każdym wierszu najwyżej raz.</p>

            {statystyki ? (
                <div className="bg-white rounded-2xl px-5 py-2">
                    <table className="w-full text-slate-900">
                        <thead>
                            <tr className="text-sm text-slate-600">
                                <td />
                                {OKRESY.map(([id, nazwa]) => <th key={id} scope="col" className="py-2 pl-3 text-right font-semibold whitespace-nowrap">{nazwa}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {Object.entries(LICZONE).map(([co, nazwa]) => (
                                <tr key={co} className="border-t border-slate-200">
                                    <th scope="row" className="py-3.5 text-left font-medium">{nazwa}</th>
                                    {OKRESY.map(([id]) => <td key={id} className="py-3.5 pl-3 text-right text-lg font-bold tabular-nums">{statystyki[co]?.[id] ?? 0}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="bg-white rounded-2xl p-6 text-slate-700">Statystyki są chwilowo niedostępne.</p>
            )}

            <p className="mt-4 text-sm text-slate-600">Kliknięcie w numer nie zawsze kończy się rozmową, a kto przepisze numer ręcznie, nie zostanie policzony. Liczby pokazują więc, czy strona działa, a nie dokładną liczbę telefonów.</p>
        </>
    );
}
