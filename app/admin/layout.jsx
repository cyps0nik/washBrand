import { firma } from '../../data/content';

// Panel właściciela. Ma własny manifest, żeby dało się go dodać do ekranu głównego telefonu jak aplikację.
export const metadata = {
    title: 'Panel',
    description: `Panel ${firma.nazwa}`,
    robots: { index: false, follow: false },
    manifest: '/admin.webmanifest',
    appleWebApp: { capable: true, title: 'Eco-Power panel' },
};

export const viewport = { themeColor: '#0f172a' };

export default function UkladPanelu({ children }) {
    return <div className="flex-grow bg-slate-100">{children}</div>;
}
