// Współdzielony skrypt dla routów: / oraz /ustawienia/wyzwanie-roczne

function kluczCeluRocznego(rok: number): string {
  return `wyzwanie-czytelnicze-${rok}`;
}

export function odczytajCelRoczny(rok: number): number | null {
  const zapisanyCel = localStorage.getItem(kluczCeluRocznego(rok));
  if (zapisanyCel === null) {
    return null;
  }

  const cel = Number(zapisanyCel);
  if (!Number.isSafeInteger(cel) || cel <= 0) {
    throw new Error("Zapisany cel roczny jest nieprawidłowy.");
  }

  return cel;
}

export function zapiszCelRoczny(rok: number, cel: number): void {
  if (!Number.isSafeInteger(cel) || cel <= 0) {
    throw new Error("Cel roczny musi być dodatnią liczbą całkowitą.");
  }

  localStorage.setItem(kluczCeluRocznego(rok), String(cel));
}
