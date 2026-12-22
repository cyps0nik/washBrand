"use client";

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { firma, menu, widocznosc } from '../data/content';
import { useDaneStrony } from '../lib/daneStrony';
import Ikona from './Ikona';
import { przyciskGlowny } from './klasy';

export default function Navbar() {
    // „Produkty" są w menu, gdy w panelu jest widoczny produkt, reszta według `widocznosc`
    const { produkty } = useDaneStrony();
    const widoczne = { ...widocznosc, produkty: produkty.length > 0 };
    const pozycjeMenu = menu.filter((pozycja) => !pozycja.tylkoGdy || widoczne[pozycja.tylkoGdy]);

    // Stan przechowujący informację, czy menu mobilne jest otwarte
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Funkcja zamykająca menu po kliknięciu w link (na telefonie)
    const closeMenu = () => setIsMenuOpen(false);
    const navRef = useRef(null);

    // Otwarte menu zamyka klawisz Esc oraz kliknięcie poza paskiem nawigacji
    useEffect(() => {
        if (!isMenuOpen) return;
        const naKlawisz = (e) => {
            if (e.key === 'Escape') setIsMenuOpen(false);
        };
        const naKlikniecie = (e) => {
            if (navRef.current && !navRef.current.contains(e.target)) setIsMenuOpen(false);
        };
        document.addEventListener('keydown', naKlawisz);
        document.addEventListener('pointerdown', naKlikniecie);
        return () => {
            document.removeEventListener('keydown', naKlawisz);
            document.removeEventListener('pointerdown', naKlikniecie);
        };
    }, [isMenuOpen]);

    return (
        <nav ref={navRef} aria-label="Menu główne" className="bg-white border-b border-fuga sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo */}
                    <div className="flex-shrink-0 flex items-center">
                        <Link href="/" onClick={closeMenu} className="inline-flex items-center gap-2.5 min-h-11 font-bold text-xl text-grafit">
                            <Image src="/logo.webp" alt="" width={44} height={44} priority />
                            {firma.nazwa}
                        </Link>
                    </div>

                    {/* Menu na komputerach */}
                    <div className="hidden lg:flex gap-6 items-center">
                        {pozycjeMenu.map((pozycja) => (
                            <Link key={pozycja.id} href={pozycja.link} className="text-grafit hover:text-woda px-2 py-2 font-medium transition-colors">
                                {pozycja.nazwa}
                            </Link>
                        ))}
                        <a href={`tel:${firma.telefon.replace(/\s/g, '')}`} className={`${przyciskGlowny} !min-h-11 !px-4 !py-2 whitespace-nowrap`}>
                            <Ikona nazwa="telefon" />
                            {firma.telefon}
                        </a>
                    </div>

                    {/* Menu na telefonach i tabletach. Przycisk „Zadzwoń" jest tam na dolnym pasku (PasekMobilny) */}
                    <button
                        type="button"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-label={isMenuOpen ? 'Zamknij menu' : 'Otwórz menu'}
                        aria-expanded={isMenuOpen}
                        aria-controls="menu-mobilne"
                        className="lg:hidden w-11 h-11 -mr-2 flex items-center justify-center rounded-lg text-grafit"
                    >
                        <Ikona nazwa={isMenuOpen ? 'zamknij' : 'menu'} className="w-7 h-7" />
                    </button>

                </div>
            </div>

            {/* Rozwijane menu mobilne */}
            {isMenuOpen && (
                <div id="menu-mobilne" className="lg:hidden bg-white border-y border-fuga absolute w-full left-0">
                    <div className="px-4 py-2 divide-y divide-fuga">
                        {pozycjeMenu.map((pozycja) => (
                            <Link key={pozycja.id} href={pozycja.link} onClick={closeMenu} className="block py-3.5 text-lg font-medium text-grafit hover:text-woda">
                                {pozycja.nazwa}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </nav>
    );
}