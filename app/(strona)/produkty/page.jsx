import { Suspense } from 'react';
import { firma, produktySekcja, seo } from '../../../data/content';
import Ikona from '../../../components/Ikona';
import ListaProduktow from '../../../components/ListaProduktow';
import { kontener, przyciskGlowny } from '../../../components/klasy';

// Produkty pochodzą z panelu. Dopóki nie ma żadnego widocznego, Worker zwraca tu 404.
export const metadata = {
    title: 'Produkty',
    description: produktySekcja.opisSeo,
    alternates: { canonical: '/produkty' },
    // Własny podgląd linku, bo właściciel może go udostępniać np. na Facebooku
    openGraph: {
        type: 'website',
        locale: 'pl_PL',
        siteName: firma.nazwa,
        title: `${produktySekcja.naglowek} – ${firma.nazwa}`,
        description: produktySekcja.opisSeo,
        images: [{ url: seo.obrazek, alt: seo.tytul }],
    },
};

export default function ProduktyPage() {
    return (
        <div className="bg-white py-10 lg:py-16">
            <div className={kontener}>
                <h1 className="text-4xl lg:text-5xl font-bold text-grafit">{produktySekcja.naglowek}</h1>
                <p className="mt-3 mb-8 lg:mb-12 text-lg text-grafit-jasny max-w-prose">{produktySekcja.opis}</p>

                {/* Suspense, bo lista czyta kategorię z adresu, a tej przy budowaniu strony nie znamy */}
                <Suspense fallback={<div className="h-64" aria-busy="true" />}>
                    <ListaProduktow />
                </Suspense>

                {/* Informacja o sposobie zamawiania */}
                <div className="mt-14 pt-8 border-t border-fuga max-w-2xl">
                    <h2 className="text-2xl font-semibold text-grafit">{produktySekcja.jakZamawiac}</h2>
                    <p className="mt-2 mb-5 text-lg text-grafit-jasny">{produktySekcja.jakZamawiacOpis}</p>
                    <a href={`tel:${firma.telefon.replace(/\s/g, '')}`} className={przyciskGlowny}>
                        <Ikona nazwa="telefon" />
                        {firma.telefon}
                    </a>
                </div>
            </div>
        </div>
    );
}
