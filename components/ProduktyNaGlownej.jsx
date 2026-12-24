"use client";

import Image from 'next/image';
import Link from 'next/link';
import { produktySekcja } from '../data/content';
import { adresMiniatury, useDaneStrony } from '../lib/daneStrony';
import { ILE_NA_GLOWNEJ } from '../lib/produktyNaGlownej';
import { bezSierotek } from '../lib/tekst';
import { kwota } from '../lib/cena';
import { kontener, naglowek, przyciskCichy } from './klasy';

// Pasek z najnowszymi dostępnymi produktami. Na telefonie przesuwa się go palcem.
// Bez produktów w panelu sekcja się nie pokazuje.
export default function ProduktyNaGlownej() {
    const { produkty, ileProduktow } = useDaneStrony();
    const najnowsze = produkty.filter((produkt) => produkt.dostepny).slice(0, ILE_NA_GLOWNEJ);
    if (najnowsze.length === 0) return null;

    return (
        <section id="produkty" className="py-16 lg:py-20 bg-kostka">
            <div className={kontener}>
                <h2 className={naglowek}>{produktySekcja.naglowek}</h2>
                <p className="mt-3 text-lg text-grafit-jasny max-w-prose">{bezSierotek(produktySekcja.opis)}</p>

                {/* Ujemne marginesy: na telefonie pasek sięga krawędzi ekranu, więc widać, że jest go więcej */}
                <ul className="mt-8 -mx-4 px-4 scroll-px-4 pb-2 flex gap-4 overflow-x-auto snap-x sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-4 sm:gap-6 sm:overflow-visible">
                    {najnowsze.map((produkt) => (
                        <li key={produkt.id} className="w-[42vw] max-w-56 shrink-0 snap-start sm:w-auto sm:max-w-none min-w-0">
                            <Link href={`/produkty#produkt-${produkt.id}`} className="group block rounded-xl">
                                <Image
                                    src={adresMiniatury(produkt.zdjecia[0])}
                                    alt=""
                                    width={480}
                                    height={600}
                                    className="w-full aspect-[4/5] object-cover rounded-xl bg-white"
                                />
                                <h3 className="mt-3 text-base sm:text-lg font-medium text-grafit leading-snug line-clamp-2 break-words group-hover:underline underline-offset-4">{produkt.nazwa}</h3>
                                <p className="mt-1 text-xl font-bold text-grafit">{kwota(produkt.cena)} zł</p>
                            </Link>
                        </li>
                    ))}
                </ul>

                <Link href="/produkty" className={`${przyciskCichy} mt-8 w-full sm:w-auto`}>
                    {produktySekcja.zobaczWszystkie}{ileProduktow > najnowsze.length && ` (${ileProduktow})`}
                </Link>
            </div>
        </section>
    );
}
