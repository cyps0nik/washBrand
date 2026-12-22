import { faq, faqSekcja } from '../data/content';
import Ikona from './Ikona';
import { kontener, naglowek } from './klasy';

// Dane dla Google (FAQPage) – pytania mogą pojawić się bezpośrednio w wynikach wyszukiwania
const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faq.map((element) => ({
        "@type": "Question",
        "name": element.pytanie,
        "acceptedAnswer": { "@type": "Answer", "text": element.odpowiedz },
    })),
};

export default function FAQ() {
    return (
        <section id="faq" className="py-16 lg:py-20 bg-kostka">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
            />
            <div className={`${kontener} grid gap-8 lg:grid-cols-[1fr_2fr]`}>
                <h2 className={naglowek}>{faqSekcja.naglowek}</h2>
                <div className="divide-y divide-fuga border-y border-fuga">
                    {faq.map((element) => (
                        <details key={element.id} className="group">
                            <summary className="flex justify-between items-center gap-4 py-5 text-lg font-medium cursor-pointer list-none [&::-webkit-details-marker]:hidden text-grafit hover:text-woda">
                                {element.pytanie}
                                <Ikona nazwa="strzalka" className="w-6 h-6 text-woda transition-transform group-open:rotate-180" />
                            </summary>
                            <p className="pb-6 pr-10 text-grafit-jasny max-w-prose">{element.odpowiedz}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
