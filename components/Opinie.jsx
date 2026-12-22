import { opinie, opinieSekcja } from '../data/content';

export default function Opinie() {
    // Bez opinii sekcja się nie pokazuje (nie wyświetlamy pustego miejsca)
    if (!opinie || opinie.length === 0) return null;

    return (
        <section id="opinie" className="py-16 bg-white px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="mb-10">
                    <h2 className="text-3xl sm:text-4xl font-bold text-grafit">{opinieSekcja.naglowek}</h2>
                    <p className="mt-4 text-lg text-grafit-jasny">{opinieSekcja.opis}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {opinie.map((opinia) => {
                        const gwiazdki = Math.min(Math.max(Math.round(opinia.ocena || 5), 1), 5);
                        return (
                            <figure key={opinia.id} className="bg-kostka rounded-xl p-6 border border-fuga flex flex-col">
                                <div className="text-amber-400 text-xl mb-3" aria-label={`Ocena: ${gwiazdki} na 5`}>
                                    {'★'.repeat(gwiazdki)}
                                    <span className="text-slate-300">{'★'.repeat(5 - gwiazdki)}</span>
                                </div>
                                <blockquote className="text-grafit-jasny flex-grow">„{opinia.tresc}”</blockquote>
                                <figcaption className="mt-4 font-semibold text-grafit">
                                    {opinia.imie}
                                    {opinia.miejscowosc && <span className="font-normal text-grafit-jasny">, {opinia.miejscowosc}</span>}
                                </figcaption>
                            </figure>
                        );
                    })}
                </div>

                {opinieSekcja.link && (
                    <div className="mt-10">
                        <a
                            href={opinieSekcja.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-woda font-bold underline hover:text-woda-ciemna"
                        >
                            {opinieSekcja.linkTekst}
                        </a>
                    </div>
                )}
            </div>
        </section>
    );
}
