import { formularz } from '../data/content';

// Wysyła zgłoszenie do Workera (worker/formularz.js). Przy błędzie odsyłamy wpisane dane do formularza,
// żeby ich nie wyczyścił. Pod `npm run dev` Workera nie ma, więc formularze testuj przez `npm run preview`.
export async function wyslijZapytanie(formData, czasWypelniania) {
    const wartosci = Object.fromEntries(formData);
    try {
        const odpowiedz = await fetch('/api/wycena', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...wartosci, czas_ms: czasWypelniania }),
        });
        const wynik = await odpowiedz.json();
        return { ...wynik, wartosci };
    } catch {
        return { success: false, error: formularz.bladWysylki, zadzwon: true, wartosci };
    }
}
