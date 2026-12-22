import { hero, firma } from '../data/content';
import { bezSierotek } from '../lib/tekst';
import Ikona from './Ikona';
import Podjazd from './Podjazd';
import { kontener, przyciskCichy, przyciskGlowny } from './klasy';

export default function Hero() {
    return (
        <section className="relative overflow-hidden bg-kostka">
            <Podjazd />
            <div className={`relative ${kontener} pt-9 pb-52 sm:pt-14 lg:py-24`}>
                <div className="max-w-xl">
                    <h1 className="text-[clamp(1.75rem,8.4vw,2.75rem)] lg:text-5xl font-bold leading-[1.08] text-grafit">
                        {bezSierotek(hero.naglowek)}
                    </h1>
                    <p className="mt-5 text-lg sm:text-xl text-grafit-jasny">{bezSierotek(hero.podtytul)}</p>

                    <div className="mt-7 flex flex-col sm:flex-row gap-3">
                        <a href={`tel:${firma.telefon.replace(/\s/g, '')}`} className={przyciskGlowny}>
                            <Ikona nazwa="telefon" />
                            {hero.przyciskGlosny}
                        </a>
                        <a href="#kalkulator" className={przyciskCichy}>{hero.przyciskCichy}</a>
                    </div>

                    {/* Atuty – krótkie hasła budujące zaufanie */}
                    {hero.atuty?.length > 0 && (
                        <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 font-medium text-grafit">
                            {hero.atuty.map((atut) => (
                                <li key={atut} className="flex items-center gap-1.5">
                                    <Ikona nazwa="ptaszek" grubosc={3} className="w-5 h-5 text-lisc-ciemny" />
                                    {atut}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
}
