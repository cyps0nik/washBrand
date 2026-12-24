"use client";

import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useCallback, useRef } from 'react';
import { firma, produktySekcja } from '../data/content';
import { adresMiniatury, usePelneDane } from '../lib/daneStrony';
import { useHash } from '../lib/useHash';
import { kwota } from '../lib/cena';
import Ikona from './Ikona';
import KategorieSklepu, { grupyProduktow } from './KategorieSklepu';
import OknoProduktu, { Dostepnosc } from './OknoProduktu';
import { link, przyciskGlowny } from './klasy';

const telefon = `tel:${firma.telefon.replace(/\s/g, '')}`;

// Produkty jako siatka zdjęć z ceną. Otwarty produkt jest w adresie (/produkty#produkt-…),
// więc „wstecz" zamyka okno, a link do konkretnego produktu można komuś wysłać.
export default function ListaProduktow() {
    const { produkty, kategorie, gotowe, blad } = usePelneDane();
    const kategoria = useSearchParams().get('kategoria');
    const hash = useHash();
    const otwartyZListy = useRef(false);
    const wybrany = produkty.find((produkt) => `produkt-${produkt.id}` === hash);

    const zamknij = useCallback(() => {
        if (otwartyZListy.current) {
            otwartyZListy.current = false;
            window.history.back();
            return;
        }
        // Wejście prosto z linku: nie ma dokąd wracać, więc tylko czyścimy adres
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
    }, []);

    if (!gotowe) return <div className="h-64" aria-busy="true" />;

    // Bez produktów Worker zwraca 404, więc pusta lista to tu tylko nieudane pobranie danych
    if (blad || produkty.length === 0) {
        return (
            <p className="text-lg text-grafit-jasny py-8">
                {produktySekcja.blad}{' '}
                <a href={telefon} className={`font-semibold whitespace-nowrap ${link}`}>{firma.telefon}</a>
            </p>
        );
    }

    const grupy = grupyProduktow(produkty, kategorie);
    const grupa = grupy.find((g) => g.id === kategoria); // nieznana albo usunięta kategoria = wszystkie

    return (
        <>
            {/* Jedna grupa to po prostu cały sklep, więc nie ma czego wybierać */}
            {grupy.length > 1 && <KategorieSklepu grupy={grupy} wybrana={grupa?.id ?? ''} ile={produkty.length} />}

            <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
                {(grupa?.produkty ?? produkty).map((produkt, i) => (
                    <li key={produkt.id} className="flex flex-col min-w-0">
                        <a href={`#produkt-${produkt.id}`} onClick={() => { otwartyZListy.current = true; }} className="group block rounded-xl">
                            <Image
                                src={adresMiniatury(produkt.zdjecia[0])}
                                alt=""
                                width={480}
                                height={600}
                                loading={i < 4 ? 'eager' : 'lazy'}
                                className={`w-full aspect-[4/5] object-cover rounded-xl bg-kostka ${produkt.dostepny ? '' : 'opacity-60'}`}
                            />
                            <h2 className="mt-3 text-base sm:text-lg font-medium text-grafit leading-snug line-clamp-3 break-words group-hover:underline underline-offset-4">{produkt.nazwa}</h2>
                        </a>
                        <p className="mt-1 text-xl sm:text-2xl font-bold text-grafit">{kwota(produkt.cena)} zł</p>
                        {!produkt.dostepny && <Dostepnosc produkt={produkt} />}
                        <div className="mt-auto pt-3">
                            <a href={telefon} aria-label={`${produktySekcja.zadzwon}: ${produkt.nazwa}`} className={`${przyciskGlowny} w-full !px-3`}>
                                <Ikona nazwa="telefon" />
                                {produktySekcja.zadzwon}
                            </a>
                        </div>
                    </li>
                ))}
            </ul>

            {wybrany && <OknoProduktu key={wybrany.id} produkt={wybrany} onZamknij={zamknij} />}
        </>
    );
}
