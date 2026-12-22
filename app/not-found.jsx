import Link from 'next/link';
import { firma, strona404 } from '../data/content';
import Ikona from '../components/Ikona';
import UkladStrony from '../components/UkladStrony';
import { kontener, przyciskCichy, przyciskGlowny } from '../components/klasy';

export const metadata = {
    title: strona404.naglowek,
};

export default function NotFound() {
    return (
        <UkladStrony>
            <div className={`${kontener} py-20 lg:py-28`}>
                <h1 className="text-4xl lg:text-5xl font-bold text-grafit">{strona404.naglowek}</h1>
                <p className="mt-4 text-lg sm:text-xl text-grafit-jasny">{strona404.opis}</p>
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                    <Link href="/" className={przyciskGlowny}>{strona404.przycisk}</Link>
                    <a href={`tel:${firma.telefon.replace(/\s/g, '')}`} className={przyciskCichy}>
                        <Ikona nazwa="telefon" />
                        {firma.telefon}
                    </a>
                </div>
            </div>
        </UkladStrony>
    );
}
