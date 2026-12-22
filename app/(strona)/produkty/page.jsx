import { firma, produktySekcja } from '../../../data/content';
import ListaProduktow from '../../../components/ListaProduktow';

// Produkty pochodzą z panelu. Dopóki nie ma żadnego widocznego, Worker zwraca tu 404.
export const metadata = {
    title: 'Produkty',
    description: produktySekcja.opisSeo,
    alternates: { canonical: '/produkty' },
};

export default function ProduktyPage() {
    return (
        <div className="bg-slate-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{produktySekcja.naglowek}</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">{produktySekcja.opis}</p>
                </div>

                <ListaProduktow />

                {/* Informacja o sposobie zamawiania */}
                <div className="bg-blue-50 border border-blue-200 p-6 mt-12 rounded-xl max-w-3xl mx-auto text-center">
                    <h2 className="text-lg font-bold text-blue-900 mb-2">{produktySekcja.jakZamawiac}</h2>
                    <p className="text-blue-900 mb-4">{produktySekcja.jakZamawiacOpis}</p>
                    <a
                        href={`tel:${firma.telefon.replace(/\s/g, '')}`}
                        className="inline-flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 font-bold py-3 px-6 rounded-lg shadow-sm transition-colors"
                    >
                        {firma.telefon}
                    </a>
                </div>
            </div>
        </div>
    );
}
