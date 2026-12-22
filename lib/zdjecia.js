// Przygotowanie zdjęć w panelu, jeszcze w telefonie: zmniejszenie i zapis jako JPG.
// Nowy plik nie zawiera danych z aparatu, w tym lokalizacji GPS (posesje klientów).

const MAKS_BOK = 1400;
const JAKOSC = 0.82;

export async function przygotujZdjecie(plik) {
    const adres = URL.createObjectURL(plik);
    try {
        const obraz = new Image();
        obraz.src = adres;
        await obraz.decode();

        const skala = Math.min(1, MAKS_BOK / Math.max(obraz.naturalWidth, obraz.naturalHeight));
        const plotno = document.createElement('canvas');
        plotno.width = Math.round(obraz.naturalWidth * skala);
        plotno.height = Math.round(obraz.naturalHeight * skala);
        const pedzel = plotno.getContext('2d');
        pedzel.fillStyle = '#ffffff'; // przezroczyste tło (PNG) nie zrobi się czarne
        pedzel.fillRect(0, 0, plotno.width, plotno.height);
        pedzel.drawImage(obraz, 0, 0, plotno.width, plotno.height);

        const jpg = await new Promise((gotowe) => plotno.toBlob(gotowe, 'image/jpeg', JAKOSC));
        if (!jpg) throw new Error('toBlob');
        return jpg;
    } catch {
        throw new Error(`Nie udało się otworzyć pliku „${plik.name}”. Wybierz zdjęcie JPG lub PNG.`);
    } finally {
        URL.revokeObjectURL(adres);
    }
}
