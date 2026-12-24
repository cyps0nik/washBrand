import { produktySekcja } from '../data/content';

export const POZOSTALE = 'pozostale'; // w adresie: produkty bez kategorii

// Kategorie z panelu, w których klient ma co zobaczyć. Produkty bez kategorii trafiają na koniec, do „Pozostałe”.
export function grupyProduktow(produkty, kategorie) {
    const grupy = kategorie
        .map((k) => ({ ...k, produkty: produkty.filter((p) => p.kategoria === k.id) }))
        .filter((grupa) => grupa.produkty.length > 0);
    if (grupy.length === 0) return [];
    const reszta = produkty.filter((p) => !kategorie.some((k) => k.id === p.kategoria));
    return reszta.length > 0 ? [...grupy, { id: POZOSTALE, nazwa: produktySekcja.pozostale, produkty: reszta }] : grupy;
}

// Przyciski nad produktami. Wybór jest w adresie, więc link do kategorii można komuś wysłać.
export default function KategorieSklepu({ grupy, wybrana, ile }) {
    const wybierz = (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // otwarcie w nowej karcie
        e.preventDefault();
        window.history.replaceState(null, '', e.currentTarget.href);
    };

    return (
        <nav aria-label={produktySekcja.kategorie} className="mb-8">
            <ul className="flex flex-wrap gap-2">
                {[{ id: '', nazwa: produktySekcja.wszystkie, ile }, ...grupy.map((g) => ({ ...g, ile: g.produkty.length }))].map((pozycja) => (
                    <li key={pozycja.id} className="max-w-full">
                        <a
                            href={pozycja.id ? `/produkty?kategoria=${pozycja.id}` : '/produkty'}
                            onClick={wybierz}
                            aria-current={pozycja.id === wybrana ? 'true' : undefined}
                            className="inline-flex items-center gap-1.5 max-w-full min-h-11 px-4 py-2 rounded-full border border-slate-400 font-medium text-grafit hover:bg-woda-jasna aria-[current]:bg-woda aria-[current]:border-woda aria-[current]:text-white transition-colors"
                        >
                            <span className="min-w-0 break-words">{pozycja.nazwa}</span>
                            <span className="text-sm">({pozycja.ile})</span>
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
