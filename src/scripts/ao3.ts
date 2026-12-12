import type { PoziomPikantnosciFanfika } from "../db/schemat";

export interface UstawieniaAO3 {
  pokazywacFanfiki: boolean;
  wyznacznik: number;
}

export const DOMYSLNE_USTAWIENIA_AO3: UstawieniaAO3 = {
  pokazywacFanfiki: false,
  wyznacznik: 280,
};

const KLUCZ_USTAWIEN_AO3 = "ustawienia-ao3";

export const NAZWY_MIESIECY = [
  "Styczeń",
  "Luty",
  "Marzec",
  "Kwiecień",
  "Maj",
  "Czerwiec",
  "Lipiec",
  "Sierpień",
  "Wrzesień",
  "Październik",
  "Listopad",
  "Grudzień",
];

export function odczytajUstawieniaAO3(): UstawieniaAO3 {
  const zapis = localStorage.getItem(KLUCZ_USTAWIEN_AO3);
  if (zapis === null) return { ...DOMYSLNE_USTAWIENIA_AO3 };

  let ustawienia: unknown;
  try {
    ustawienia = JSON.parse(zapis);
  } catch {
    throw new Error("Zapisane ustawienia AO3 są nieprawidłowe.");
  }

  if (
    typeof ustawienia !== "object" ||
    ustawienia === null ||
    !("pokazywacFanfiki" in ustawienia) ||
    typeof ustawienia.pokazywacFanfiki !== "boolean" ||
    !("wyznacznik" in ustawienia) ||
    typeof ustawienia.wyznacznik !== "number" ||
    !Number.isInteger(ustawienia.wyznacznik) ||
    ustawienia.wyznacznik < 250 ||
    ustawienia.wyznacznik > 300
  ) {
    throw new Error("Zapisane ustawienia AO3 są nieprawidłowe.");
  }

  return {
    pokazywacFanfiki: ustawienia.pokazywacFanfiki,
    wyznacznik: ustawienia.wyznacznik,
  };
}

export function zapiszUstawieniaAO3(ustawienia: UstawieniaAO3): void {
  if (
    typeof ustawienia.pokazywacFanfiki !== "boolean" ||
    !Number.isInteger(ustawienia.wyznacznik) ||
    ustawienia.wyznacznik < 250 ||
    ustawienia.wyznacznik > 300
  ) {
    throw new Error("Nie można zapisać nieprawidłowych ustawień AO3.");
  }

  localStorage.setItem(KLUCZ_USTAWIEN_AO3, JSON.stringify(ustawienia));
}

export function obliczStronyFanfika(
  liczbaSlow: number,
  wyznacznik: number,
): number {
  if (!Number.isSafeInteger(liczbaSlow) || liczbaSlow <= 0) {
    throw new Error("Liczba słów musi być dodatnią liczbą całkowitą.");
  }
  if (!Number.isInteger(wyznacznik) || wyznacznik < 250 || wyznacznik > 300) {
    throw new Error("Wyznacznik musi mieścić się w zakresie 250–300.");
  }

  return Math.round(liczbaSlow / wyznacznik);
}

export function filtrujFanfikiWedlugOkresu<
  T extends { miesiac: number; rok: number },
>(fanfiki: T[], rok: number, miesiac?: number): T[] {
  return fanfiki.filter(
    (fanfik) =>
      fanfik.rok === rok &&
      (miesiac === undefined || fanfik.miesiac === miesiac),
  );
}

export const POZIOMY_PIKANTNOSCI: {
  wartosc: PoziomPikantnosciFanfika;
  etykieta: string;
}[] = [
  { wartosc: "brak", etykieta: "Brak" },
  { wartosc: "fluff", etykieta: "Fluff" },
  { wartosc: "spicy", etykieta: "Spicy" },
];
