import { firma, kontakt } from '../data/content';
import Ikona from './Ikona';
import { kontener } from './klasy';

export default function Kontakt() {
    return (
        <section id="kontakt" className="py-16 lg:py-24 bg-woda text-white">
            <div className={kontener}>
                <h2 className="text-2xl sm:text-3xl font-semibold max-w-2xl">{kontakt.naglowek}</h2>
                <p className="mt-3 text-lg max-w-prose">
                    {kontakt.opis}{kontakt.dopisek && ` ${kontakt.dopisek}`}
                </p>

                <div className="mt-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-9">
                    <a
                        href={`tel:${firma.telefon.replace(/\s/g, '')}`}
                        className="w-fit text-[clamp(1.75rem,9vw,5.5rem)] font-bold leading-none whitespace-nowrap underline decoration-white/40 decoration-4 underline-offset-[0.18em] hover:decoration-white focus-visible:outline-white"
                    >
                        {firma.telefon}
                    </a>

                    <a
                        href={`mailto:${firma.email}`}
                        className="inline-flex items-center gap-2.5 w-fit min-h-12 px-6 py-3 rounded-lg font-semibold bg-white text-woda hover:bg-woda-jasna transition-colors focus-visible:outline-white"
                    >
                        <Ikona nazwa="koperta" />
                        {kontakt.przyciskEmail}
                    </a>
                </div>
            </div>
        </section>
    );
}
