import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";

import SzablonRaportMiesiac from "../pdf/SzablonRaportMiesiac";
import SzablonRaportRok from "../pdf/SzablonRaportRok";
import { wygenerujRaportPdf } from "../scripts/generatorRaportow";
import { pobierzDaneMiesiac, pobierzDaneRok } from "../scripts/pobieranieDanychRaportow";
import { pobierzListeRaportow } from "../scripts/raporty";
import type { RaportPlik } from "../scripts/raporty";

const NAZWY_MIESIACY = [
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

export default function Raporty() {
  const nawigacja = useNavigate();
  const [czyModalOtwarty, setCzyModalOtwarty] = useState(false);
  const [raporty, setRaporty] = useState<RaportPlik[]>([]);
  const [ladowanie, setLadowanie] = useState(true);
  const [typRaportu, setTypRaportu] = useState<"miesieczne" | "roczne">(
    "miesieczne",
  );
  const [wybranyMiesiac, setWybranyMiesiac] = useState(
    new Date().getMonth() + 1,
  );
  const [wybranyRok, setWybranyRok] = useState(new Date().getFullYear());
  const [generowanie, setGenerowanie] = useState(false);
  const [blad, setBlad] = useState<string | null>(null);

  const lata = Array.from({ length: 10 }, (_, indeks) =>
    new Date().getFullYear() - indeks,
  );

  useEffect(() => {
    let aktywny = true;

    async function wczytajRaporty() {
      try {
        const pliki = await pobierzListeRaportow();
        if (aktywny) setRaporty(pliki);
      } catch (bladLadowania) {
        console.error("Błąd podczas pobierania raportów:", bladLadowania);
        if (aktywny) setBlad("Nie udało się wczytać listy raportów.");
      } finally {
        if (aktywny) setLadowanie(false);
      }
    }

    void wczytajRaporty();
    return () => {
      aktywny = false;
    };
  }, []);

  async function obsluzGenerowanieRaportu(
    zdarzenie: FormEvent<HTMLFormElement>,
  ) {
    zdarzenie.preventDefault();
    setBlad(null);
    setGenerowanie(true);

    try {
      let szablon: ReactNode;
      let nazwaPliku: string;

      if (typRaportu === "miesieczne") {
        const dane = await pobierzDaneMiesiac(wybranyRok, wybranyMiesiac);
        szablon = <SzablonRaportMiesiac dane={dane} />;
        nazwaPliku = `${NAZWY_MIESIACY[wybranyMiesiac - 1]} ${wybranyRok}.pdf`;
      } else {
        const dane = await pobierzDaneRok(wybranyRok);
        szablon = <SzablonRaportRok dane={dane} />;
        nazwaPliku = `${wybranyRok}.pdf`;
      }

      await wygenerujRaportPdf(szablon, nazwaPliku);
      setRaporty(await pobierzListeRaportow());
      setCzyModalOtwarty(false);
      nawigacja(`/raporty/${encodeURIComponent(nazwaPliku)}`);
    } catch (bladGenerowania) {
      console.error("Błąd podczas generowania raportu:", bladGenerowania);
      setBlad("Nie udało się wygenerować raportu. Spróbuj ponownie.");
    } finally {
      setGenerowanie(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Podsumowania i Raporty
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Wygenerowane raporty czytelnicze zapisane w aplikacji
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900"
              to="/"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 fill-current"
                viewBox="0 0 24 24"
              >
                <path d="M15.41 16.59 10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z" />
              </svg>
              Strona główna
            </Link>
            <button
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-700"
              onClick={() => {
                setBlad(null);
                setCzyModalOtwarty(true);
              }}
              type="button"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M12 4v16m8-8H4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
              Generuj raport
            </button>
          </div>
        </div>

        {blad && (
          <p
            aria-live="polite"
            className="mb-4 rounded-lg border border-red-300 bg-red-100 p-3 text-sm text-red-700"
          >
            {blad}
          </p>
        )}

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/50 px-6 py-4">
            <h2 className="font-semibold text-slate-800">Dostępne pliki PDF</h2>
            <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700">
              Pliki: {raporty.length}
            </span>
          </div>

          {ladowanie ? (
            <p className="p-8 text-center text-slate-500">
              Ładowanie raportów...
            </p>
          ) : raporty.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {raporty.map((raport) => (
                <div
                  className="flex items-center justify-between px-6 py-4 transition-colors hover:bg-slate-50/80"
                  key={raport.nazwa}
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-rose-50 p-2 text-rose-600">
                      <svg
                        aria-hidden="true"
                        className="h-6 w-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                    <div>
                      <span className="block font-medium text-slate-900">
                        {raport.nazwa}
                      </span>
                      <span className="text-xs text-slate-500">
                        Dokument PDF
                      </span>
                    </div>
                  </div>
                  <Link
                    className="text-sm font-medium text-primary-600 transition-colors hover:text-primary-800"
                    to={`/raporty/${encodeURIComponent(raport.nazwa)}`}
                  >
                    Otwórz podgląd →
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center text-slate-500">
              <svg
                aria-hidden="true"
                className="mx-auto mb-3 h-12 w-12 text-slate-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </svg>
              Brak wygenerowanych raportów.
            </div>
          )}
        </section>
      </div>

      {czyModalOtwarty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Generuj podsumowanie
              </h2>
              <button
                aria-label="Zamknij"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-600 disabled:opacity-50"
                disabled={generowanie}
                onClick={() => setCzyModalOtwarty(false)}
                type="button"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M6 18 18 6M6 6l12 12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </button>
            </div>

            <form className="space-y-4" onSubmit={obsluzGenerowanieRaportu}>
              <div>
                <label
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  htmlFor="wybor-typu"
                >
                  Typ raportu
                </label>
                <select
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  disabled={generowanie}
                  id="wybor-typu"
                  onChange={(zdarzenie) =>
                    setTypRaportu(
                      zdarzenie.target.value as "miesieczne" | "roczne",
                    )
                  }
                  value={typRaportu}
                >
                  <option value="miesieczne">Miesięczne</option>
                  <option value="roczne">Roczne</option>
                </select>
              </div>

              {typRaportu === "miesieczne" && (
                <div>
                  <label
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                    htmlFor="wybor-miesiaca"
                  >
                    Miesiąc
                  </label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    disabled={generowanie}
                    id="wybor-miesiaca"
                    onChange={(zdarzenie) =>
                      setWybranyMiesiac(Number(zdarzenie.target.value))
                    }
                    value={wybranyMiesiac}
                  >
                    {NAZWY_MIESIACY.map((miesiac, indeks) => (
                      <option key={miesiac} value={indeks + 1}>
                        {miesiac}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  htmlFor="wybor-roku"
                >
                  Rok
                </label>
                <select
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  disabled={generowanie}
                  id="wybor-roku"
                  onChange={(zdarzenie) =>
                    setWybranyRok(Number(zdarzenie.target.value))
                  }
                  value={wybranyRok}
                >
                  {lata.map((rok) => (
                    <option key={rok} value={rok}>
                      {rok}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50"
                  disabled={generowanie}
                  onClick={() => setCzyModalOtwarty(false)}
                  type="button"
                >
                  Anuluj
                </button>
                <button
                  className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={generowanie}
                  type="submit"
                >
                  {generowanie ? "Generowanie..." : "Generuj PDF"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}