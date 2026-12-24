import { dostepnosc } from '../data/content';
import Navbar from './Navbar';
import Footer from './Footer';
import Licznik from './Licznik';
import PasekMobilny from './PasekMobilny';

// Wspólny układ strony dla klientów: menu, treść, stopka i pasek na telefonach.
// Panel (/admin) go nie używa. Strona 404 leży poza grupą (strona), więc dodaje go sama.
export default function UkladStrony({ children }) {
    return (
        <>
            <a
                href="#tresc"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-white focus:text-woda focus:font-bold focus:px-4 focus:py-3 focus:rounded-md focus:shadow-lg"
            >
                {dostepnosc.przejdzDoTresci}
            </a>
            <Navbar />
            <main id="tresc" tabIndex={-1} className="flex-grow outline-none">
                {children}
            </main>
            <Footer />
            <PasekMobilny />
            <Licznik />
        </>
    );
}
