// Wspólny wygląd przycisków i pól na stronie dla klientów (panel /admin ma własny w components/admin/wspolne.jsx)

const przycisk = 'inline-flex items-center justify-center gap-2.5 min-h-12 px-6 py-3 rounded-lg font-semibold text-center transition-colors';

export const przyciskGlowny = `${przycisk} bg-woda hover:bg-woda-ciemna text-white disabled:opacity-60`;
export const przyciskCichy = `${przycisk} bg-white hover:bg-woda-jasna text-woda border-2 border-woda`;

export const link = 'text-woda hover:text-woda-ciemna underline underline-offset-4';

export const etykieta = 'block font-medium text-grafit mb-1.5';
export const pole = 'w-full min-h-12 px-4 py-2.5 rounded-lg border border-slate-400 outline-none focus:ring-2 focus:ring-woda focus:border-woda';

export const naglowek = 'text-3xl sm:text-4xl font-bold text-grafit';
export const kontener = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';
