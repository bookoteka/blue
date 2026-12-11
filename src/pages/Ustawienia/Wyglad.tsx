import { useState } from "react";

import { DOSTEPNE_KOLORY, type PaletaKoloru } from "../../types/kolory";
import { odczytajZapisanyOdcien, zapiszKolor } from "../../scripts/kolory";

export default function Wyglad() {
  const [wybranyOdcien, setWybranyOdcien] = useState(
    odczytajZapisanyOdcien,
  );
  const [blad, setBlad] = useState<string | null>(null);

  function obsluzZmianeKoloru(kolor: PaletaKoloru) {
    try {
      zapiszKolor(kolor.odcien);
      setWybranyOdcien(kolor.odcien);
      setBlad(null);
    } catch (bladZapisu) {
      console.error("Błąd podczas zapisywania koloru:", bladZapisu);
      setBlad("Nie udało się zapisać wybranego koloru.");
    }
  }

  return (
    <div>
      <h2 className="mb-2 text-2xl font-bold text-primary-900">Wygląd</h2>
      <p className="mb-6 text-slate-600">
        Wybierz kolor przewodni aplikacji. Zmiana zostanie zapisana na tym
        urządzeniu.
      </p>

      <section>
        <h3 className="mb-3 font-semibold text-slate-800">Kolor akcentu</h3>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {DOSTEPNE_KOLORY.map((kolor) => {
            const czyWybrany = wybranyOdcien === kolor.odcien;

            return (
              <button
                aria-label={`Wybierz kolor ${kolor.nazwa}`}
                aria-pressed={czyWybrany}
                className={`group flex flex-col items-center justify-center rounded-2xl border p-3 transition-all active:scale-95 ${
                  czyWybrany
                    ? "border-primary-600 bg-primary-50/50 ring-2 ring-primary-600/30"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
                key={kolor.id}
                onClick={() => obsluzZmianeKoloru(kolor)}
                title={kolor.nazwa}
                type="button"
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl shadow-sm transition-transform group-hover:scale-105"
                  style={{ backgroundColor: kolor.kodHex }}
                >
                  {czyWybrany && (
                    <svg
                      aria-hidden="true"
                      className="h-6 w-6 text-white drop-shadow-sm"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="m5 13 4 4L19 7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
                <span className="mt-2 text-xs font-medium text-slate-600">
                  {kolor.nazwa}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {blad && (
        <p
          aria-live="polite"
          className="mt-4 rounded-lg border border-red-300 bg-red-100 p-3 text-sm text-red-700"
        >
          {blad}
        </p>
      )}
    </div>
  );
}
