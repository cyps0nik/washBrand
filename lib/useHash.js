"use client";

import { useSyncExternalStore } from 'react';

// Tekst po # w adresie. Dzięki temu przycisk „wstecz" w telefonie zamyka okno albo wraca do listy, jak w aplikacji.
const sluchaj = (powiadom) => {
    window.addEventListener('hashchange', powiadom);
    return () => window.removeEventListener('hashchange', powiadom);
};

export const useHash = () => useSyncExternalStore(sluchaj, () => window.location.hash.slice(1), () => '');
