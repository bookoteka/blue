import {
  DOSTEPNE_KOLORY,
  ODCIEN_DOMYSLNY,
  type PaletaKoloru,
} from "../types/kolory";

const KLUCZ_KOLORU = "motyw_kolor";
const ODCIENIE_PRIMARY = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
] as const;

export function odczytajZapisanyOdcien(): string {
  const zapisanyOdcien = localStorage.getItem(KLUCZ_KOLORU);
  return (
    DOSTEPNE_KOLORY.find((kolor) => kolor.odcien === zapisanyOdcien)?.odcien ??
    ODCIEN_DOMYSLNY
  );
}

export function odczytajZapisanaPalete(): PaletaKoloru {
  const odcien = odczytajZapisanyOdcien();
  return (
    DOSTEPNE_KOLORY.find((kolor) => kolor.odcien === odcien) ??
    DOSTEPNE_KOLORY[0]
  );
}

export function zastosujZapisanyKolor(): void {
  zastosujPalete(odczytajZapisanaPalete());
}

export function zapiszKolor(odcien: string): void {
  const dostepnyKolor = DOSTEPNE_KOLORY.find(
    (kolor) => kolor.odcien === odcien,
  );
  if (!dostepnyKolor) {
    throw new Error("Wybrany kolor akcentu jest nieprawidłowy.");
  }

  localStorage.setItem(KLUCZ_KOLORU, dostepnyKolor.odcien);
  zastosujPalete(dostepnyKolor);
}

function zastosujPalete(paleta: PaletaKoloru): void {
  document.documentElement.style.setProperty(
    "--p-odcien",
    paleta.odcien,
  );

  for (const odcien of ODCIENIE_PRIMARY) {
    const nazwaZmiennej = `--p-kolor-${odcien}`;
    const kolor = paleta.odcieniePrimary?.[odcien];

    if (kolor) {
      document.documentElement.style.setProperty(nazwaZmiennej, kolor);
    } else {
      document.documentElement.style.removeProperty(nazwaZmiennej);
    }
  }
}
