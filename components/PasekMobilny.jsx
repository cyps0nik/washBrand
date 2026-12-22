import Link from 'next/link';
import { firma, pasekMobilny } from '../data/content';
import Ikona from './Ikona';
import { przyciskCichy, przyciskGlowny } from './klasy';

// Pasek z przyciskami przyklejony do dołu ekranu – na telefonach i tabletach (lg:hidden)
export default function PasekMobilny() {
    return (
        <>
            {/* Odstęp, żeby pasek nie zasłaniał dołu stopki */}
            <div className="h-[4.5rem] lg:hidden bg-grafit" aria-hidden="true" />

            <nav aria-label={pasekMobilny.opis} className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-fuga px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
                <div className="flex gap-2">
                    <a href={`tel:${firma.telefon.replace(/\s/g, '')}`} className={`${przyciskGlowny} flex-1 !px-3`}>
                        <Ikona nazwa="telefon" />
                        {pasekMobilny.zadzwon}
                    </a>
                    <Link href="/#formularz" className={`${przyciskCichy} flex-1 !px-3`}>
                        {pasekMobilny.wycena}
                    </Link>
                </div>
            </nav>
        </>
    );
}
