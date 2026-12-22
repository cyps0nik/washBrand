"use client";

import { useState } from 'react';
import { firma } from '../../data/content';
import { api } from '../../lib/apiPanelu';
import { Blad, Pole, klasaPola, klasaPrzycisku } from './wspolne';

export default function Logowanie({ onZalogowano }) {
    const [haslo, setHaslo] = useState('');
    const [widoczne, setWidoczne] = useState(false);
    const [blad, setBlad] = useState('');
    const [trwa, setTrwa] = useState(false);

    const zaloguj = async (e) => {
        e.preventDefault();
        setBlad('');
        setTrwa(true);
        try {
            await api('POST', 'logowanie', { haslo });
            await onZalogowano();
        } catch (err) {
            setBlad(err.message);
        } finally {
            setTrwa(false);
        }
    };

    return (
        <main className="max-w-sm mx-auto px-4 py-16">
            <form onSubmit={zaloguj} className="bg-white rounded-2xl p-6 space-y-5">
                <h1 className="text-2xl font-bold text-slate-900">Panel {firma.nazwa}</h1>
                {/* Stała nazwa użytkownika pomaga telefonowi zapamiętać hasło */}
                <input type="text" name="username" autoComplete="username" value={firma.nazwa} readOnly hidden />
                <Pole id="haslo" etykieta="Hasło">
                    <input
                        id="haslo"
                        type={widoczne ? 'text' : 'password'}
                        value={haslo}
                        onChange={(e) => setHaslo(e.target.value)}
                        autoComplete="current-password"
                        autoCapitalize="none"
                        className={klasaPola}
                    />
                </Pole>
                <label className="flex items-center gap-3 min-h-11 cursor-pointer text-slate-700">
                    <input type="checkbox" checked={widoczne} onChange={(e) => setWidoczne(e.target.checked)} className="w-5 h-5 accent-blue-600" />
                    Pokaż hasło
                </label>
                <Blad>{blad}</Blad>
                <button type="submit" disabled={trwa || !haslo} className={`${klasaPrzycisku.glowny} w-full`}>{trwa ? 'Loguję…' : 'Zaloguj się'}</button>
            </form>
        </main>
    );
}
