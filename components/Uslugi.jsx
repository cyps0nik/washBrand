import Link from 'next/link';
import { uslugi, uslugiSekcja, uslugiPrzyciski, kalkulator, stawki } from '../data/content';
import { adresPodstrony, uslugiZPodstrona } from '../lib/podstronyUslug';
import { bezSierotek } from '../lib/tekst';
import PrzyciskWycen from './PrzyciskWycen';
import CenaUslugi from './CenaUslugi';
import Powierzchnia from './Powierzchnia';
import { kontener, link, naglowek, przyciskCichy } from './klasy';

// Usługi, które da się wycenić w kalkulatorze (mają suwak i stawkę)
const wKalkulatorze = new Set(
    kalkulator.suwaki.filter((suwak) => typeof stawki[suwak.id] === 'number').map((suwak) => suwak.id)
);

// Usługi jako cennik: rysunek powierzchni, opis, cena i przycisk w jednym wierszu
export default function Uslugi() {
    return (
        <section id="uslugi" className="py-16 lg:py-20 bg-white">
            <div className={kontener}>
                <h2 className={naglowek}>{bezSierotek(uslugiSekcja.naglowek)}</h2>
                <p className="mt-3 text-lg text-grafit-jasny">{uslugiSekcja.opis}</p>

                <ul className="mt-8 divide-y divide-fuga border-y border-fuga">
                    {uslugi.map((usluga) => (
                        <li key={usluga.id} className="py-6 grid gap-x-8 gap-y-4 sm:grid-cols-[12rem_1fr] lg:grid-cols-[15rem_1fr_20rem] items-center">
                            {/* Proporcje jak w rysunku (240×160), żeby na telefonie nic nie było ucięte */}
                            <Powierzchnia id={usluga.id} className="w-full aspect-[3/2] rounded-lg sm:row-span-2 lg:row-span-1" />
                            <div>
                                <h3 className="text-xl sm:text-2xl font-semibold text-grafit">{usluga.nazwa}</h3>
                                <p className="mt-1.5 text-grafit-jasny max-w-prose">{bezSierotek(usluga.opis)}</p>
                                {uslugiZPodstrona.includes(usluga) && (
                                    <Link href={adresPodstrony(usluga)} className={`inline-flex items-center min-h-11 font-medium ${link}`}>
                                        {uslugiPrzyciski.wiecej}
                                    </Link>
                                )}
                            </div>
                            <div className="sm:col-start-2 lg:col-start-3">
                                <p className="mb-3 font-semibold text-grafit">{usluga.cena || <CenaUslugi id={usluga.id} />}</p>
                                {wKalkulatorze.has(usluga.id) ? (
                                    <PrzyciskWycen id={usluga.id} className={`${przyciskCichy} w-full sm:w-auto lg:w-full`}>
                                        {uslugiPrzyciski.wycen}
                                    </PrzyciskWycen>
                                ) : (
                                    <a href="#formularz" className={`${przyciskCichy} w-full sm:w-auto lg:w-full`}>
                                        {uslugiPrzyciski.zapytaj}
                                    </a>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
