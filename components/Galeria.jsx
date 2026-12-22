"use client";

import Image from 'next/image';
import { galeriaSekcja } from '../data/content';
import { adresZdjecia, useDaneStrony } from '../lib/daneStrony';
import { kontener, naglowek } from './klasy';

function Zdjecie({ id, etykieta, kolor, tytul }) {
    return (
        <div className="relative">
            <Image
                src={adresZdjecia(id)}
                alt={`${etykieta}: ${tytul}`}
                width={800}
                height={600}
                className="w-full aspect-4/3 object-cover bg-kostka"
            />
            <span className={`absolute left-0 bottom-0 ${kolor} text-white font-semibold px-3 py-1`} aria-hidden="true">{etykieta}</span>
        </div>
    );
}

// Zdjęcia przed/po dodawane w panelu. Bez zdjęć sekcja się nie pokazuje.
export default function Galeria() {
    const { galeria } = useDaneStrony();
    if (galeria.length === 0) return null;

    return (
        <section id="galeria" className="py-16 lg:py-20 bg-white border-t border-fuga">
            <div className={kontener}>
                <h2 className={naglowek}>{galeriaSekcja.naglowek}</h2>
                <p className="mt-3 text-lg text-grafit-jasny">{galeriaSekcja.opis}</p>

                <div className={`mt-8 grid gap-10 ${galeria.length > 1 ? 'lg:grid-cols-2' : 'max-w-4xl'}`}>
                    {galeria.map((projekt) => (
                        <figure key={projekt.id}>
                            <div className="grid sm:grid-cols-2 gap-1 rounded-lg overflow-hidden">
                                <Zdjecie id={projekt.przed} etykieta={galeriaSekcja.przed} kolor="bg-grafit" tytul={projekt.tytul} />
                                <Zdjecie id={projekt.po} etykieta={galeriaSekcja.po} kolor="bg-lisc-ciemny" tytul={projekt.tytul} />
                            </div>
                            <figcaption className="mt-3 text-lg font-medium text-grafit break-words">{projekt.tytul}</figcaption>
                        </figure>
                    ))}
                </div>
            </div>
        </section>
    );
}
