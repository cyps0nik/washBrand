"use client";

import Image from 'next/image';
import { useRef, useState } from 'react';
import { adresZdjecia } from '../lib/daneStrony';

// Zdjęcia produktu w całości, bez przycinania: na telefonie przesuwa się je palcem, na komputerze strzałkami.
export default function ZdjeciaProduktu({ zdjecia, nazwa }) {
    const tasma = useRef(null);
    const [numer, setNumer] = useState(0);

    const przewin = (o) => tasma.current.scrollBy({ left: o * tasma.current.clientWidth });

    // Kilka zdjęć da się też przewijać klawiaturą (Tab, potem strzałki)
    const klawiatura = zdjecia.length > 1 && { tabIndex: 0, role: 'group', 'aria-label': `Zdjęcia: ${nazwa}` };

    return (
        <div className="relative bg-kostka lg:sticky lg:top-0 lg:self-start">
            <div
                ref={tasma}
                onScroll={(e) => setNumer(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
                {...klawiatura}
                className="flex w-full overflow-x-auto motion-safe:scroll-smooth focus-visible:-outline-offset-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
                {zdjecia.map((id, i) => (
                    <Image
                        key={id}
                        src={adresZdjecia(id)}
                        alt={zdjecia.length > 1 ? `${nazwa} – zdjęcie ${i + 1} z ${zdjecia.length}` : nazwa}
                        width={800}
                        height={800}
                        loading={i === 0 ? 'eager' : 'lazy'}
                        className="w-full shrink-0 aspect-square max-h-[52dvh] lg:max-h-none object-contain snap-center"
                    />
                ))}
            </div>

            {zdjecia.length > 1 && (
                <>
                    <span className="absolute bottom-3 right-3 bg-grafit/80 text-white text-sm font-medium px-2.5 py-1 rounded-full" aria-hidden="true">
                        {numer + 1}/{zdjecia.length}
                    </span>
                    {[[-1, 'Poprzednie zdjęcie', 'left-2', 'M15 19l-7-7 7-7', numer > 0], [1, 'Następne zdjęcie', 'right-2', 'M9 5l7 7-7 7', numer < zdjecia.length - 1]].map(
                        ([kierunek, opis, strona, sciezka, widoczny]) =>
                            widoczny && (
                                <button
                                    key={opis}
                                    type="button"
                                    onClick={() => przewin(kierunek)}
                                    aria-label={opis}
                                    className={`absolute ${strona} top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full bg-white/90 text-grafit hover:bg-white`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
                                        <path strokeLinecap="round" strokeLinejoin="round" d={sciezka} />
                                    </svg>
                                </button>
                            )
                    )}
                </>
            )}
        </div>
    );
}
