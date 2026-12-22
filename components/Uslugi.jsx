import Link from 'next/link';
import { uslugi, uslugiSekcja, uslugiPrzyciski, kalkulator, stawki } from '../data/content';
import { adresPodstrony, uslugiZPodstrona } from '../lib/podstronyUslug';
import PrzyciskWycen from './PrzyciskWycen';
import CenaUslugi from './CenaUslugi';

// Usługi, które da się wycenić w kalkulatorze (mają suwak i stawkę)
const wKalkulatorze = new Set(
    kalkulator.suwaki.filter((suwak) => typeof stawki[suwak.id] === 'number').map((suwak) => suwak.id)
);

const klasaPrzycisku = 'mt-4 inline-flex items-center justify-center w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg shadow-sm transition-colors';

export default function Uslugi() {
    return (
        <section id="uslugi" className="py-16 bg-white px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-900">{uslugiSekcja.naglowek}</h2>
                    <p className="mt-4 text-lg text-gray-600">{uslugiSekcja.opis}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 xl:gap-8">
                    {uslugi.map((usluga) => (
                        <div key={usluga.id} className="flex flex-col bg-slate-50 rounded-xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                            <div className="text-4xl mb-4">{usluga.ikona}</div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">{usluga.nazwa}</h3>
                            <p className="text-gray-600 mb-6 flex-grow">{usluga.opis}</p>
                            <div className="font-bold text-blue-700 text-lg border-t border-slate-200 pt-4">
                                {usluga.cena || <CenaUslugi id={usluga.id} />}
                            </div>
                            {wKalkulatorze.has(usluga.id) ? (
                                <PrzyciskWycen id={usluga.id} className={klasaPrzycisku}>
                                    {uslugiPrzyciski.wycen}
                                </PrzyciskWycen>
                            ) : (
                                <a href="#formularz" className={klasaPrzycisku}>
                                    {uslugiPrzyciski.zapytaj}
                                </a>
                            )}
                            {uslugiZPodstrona.includes(usluga) && (
                                <Link href={adresPodstrony(usluga)} className="mt-2 inline-flex items-center justify-center min-h-11 text-blue-700 font-semibold underline">
                                    {uslugiPrzyciski.wiecej}
                                </Link>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}