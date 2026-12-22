"use client";

import Image from 'next/image';
import { galeriaSekcja } from '../data/content';
import { adresZdjecia, useDaneStrony } from '../lib/daneStrony';

function Zdjecie({ id, etykieta, kolor, tytul }) {
    return (
        <div className="flex-1 relative rounded-xl overflow-hidden shadow-inner border border-slate-200">
            <span className={`absolute top-3 left-3 ${kolor} text-white text-xs font-black px-3 py-1 rounded-md z-10 shadow-md`}>
                {etykieta.toUpperCase()}
            </span>
            <Image
                src={adresZdjecia(id)}
                alt={`${etykieta}: ${tytul}`}
                width={800}
                height={600}
                className="w-full h-48 sm:h-64 object-cover hover:scale-105 transition-transform duration-500"
            />
        </div>
    );
}

// Zdjęcia przed/po dodawane w panelu. Bez zdjęć sekcja się nie pokazuje.
export default function Galeria() {
    const { galeria } = useDaneStrony();
    if (galeria.length === 0) return null;

    return (
        <section id="galeria" className="py-16 bg-white px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">{galeriaSekcja.naglowek}</h2>
                <p className="text-center text-gray-600 mb-12">{galeriaSekcja.opis}</p>

                <div className={`grid grid-cols-1 gap-10 ${galeria.length > 1 ? 'lg:grid-cols-2' : 'max-w-3xl mx-auto'}`}>
                    {galeria.map((projekt) => (
                        <div key={projekt.id} className="bg-slate-50 p-4 rounded-2xl shadow-sm border border-slate-100">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 text-center break-words">{projekt.tytul}</h3>
                            <div className="flex flex-col sm:flex-row gap-2">
                                <Zdjecie id={projekt.przed} etykieta="Przed" kolor="bg-red-600" tytul={projekt.tytul} />
                                <Zdjecie id={projekt.po} etykieta="Po" kolor="bg-green-700" tytul={projekt.tytul} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
