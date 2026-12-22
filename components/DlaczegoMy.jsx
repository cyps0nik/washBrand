import { dlaczegoMy, dlaczegoMySekcja } from '../data/content';
import { kontener, naglowek } from './klasy';

export default function DlaczegoMy() {
    return (
        <section className="py-16 lg:py-20 bg-white border-t border-fuga">
            <div className={`${kontener} grid gap-8 lg:grid-cols-[1fr_2fr]`}>
                <h2 className={naglowek}>{dlaczegoMySekcja.naglowek}</h2>
                <div className="grid sm:grid-cols-2 gap-x-12 gap-y-8">
                    {dlaczegoMy.map((cecha) => (
                        <div key={cecha.id}>
                            <h3 className="text-xl font-semibold text-grafit">{cecha.tytul}</h3>
                            <p className="mt-1.5 text-grafit-jasny">{cecha.opis}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
