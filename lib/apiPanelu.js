// Połączenie panelu z Workerem (worker/panel.js). Rzuca błąd z komunikatem gotowym do pokazania.

export class BladApi extends Error {
    constructor(status, tresc) {
        super(tresc);
        this.status = status;
    }
}

export async function api(metoda, sciezka, dane) {
    const plik = dane instanceof Blob;
    let odpowiedz;
    try {
        odpowiedz = await fetch(`/api/panel/${sciezka}`, {
            method: metoda,
            headers: { 'X-Panel': '1', ...(dane && { 'Content-Type': plik ? dane.type : 'application/json' }) },
            body: dane && (plik ? dane : JSON.stringify(dane)),
        });
    } catch {
        throw new BladApi(0, 'Brak połączenia z internetem. Sprawdź zasięg i spróbuj ponownie.');
    }
    const wynik = await odpowiedz.json().catch(() => null);
    if (!odpowiedz.ok || !wynik) throw new BladApi(odpowiedz.status, wynik?.blad || 'Coś poszło nie tak. Spróbuj ponownie za chwilę.');
    return wynik;
}
