import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { pobierzRaport, pobierzRaportDoPobrane, usunRaport } from "../scripts/raporty";

export default function WidokRaportu() {
  const { nazwaPliku } = useParams<{ nazwaPliku: string }>();
  const nawigacja = useNavigate();
  const [urlPdf, setUrlPdf] = useState<string | null>(null);
  const [ladowanie, setLadowanie] = useState(true);
  const [blad, setBlad] = useState<string | null>(null);
  const [pokazPotwierdzenie, setPokazPotwierdzenie] = useState(false);
  const [pobieranie, setPobieranie] = useState(false);
  const [powiadomienie, setPowiadomienie] = useState<string | null>(null);

  useEffect(() => {
    let aktywny = true;
    let utworzonyUrl: string | null = null;

    async function wczytajRaport() {
      if (!nazwaPliku) {
        setBlad("Nie podano nazwy raportu.");
        setLadowanie(false);
        return;
      }

      try {
        const bajty = await pobierzRaport(nazwaPliku);
        const zawartosc = new ArrayBuffer(bajty.byteLength);
        new Uint8Array(zawartosc).set(bajty);
        const blob = new Blob([zawartosc], { type: "application/pdf" });
        utworzonyUrl = URL.createObjectURL(blob);
        if (aktywny) {
          setUrlPdf(utworzonyUrl);
        } else {
          URL.revokeObjectURL(utworzonyUrl);
        }
      } catch (bladOdczytu) {
        console.error("Błąd podczas ładowania podglądu PDF:", bladOdczytu);
        if (aktywny) setBlad("Nie udało się wczytać podglądu raportu.");
      } finally {
        if (aktywny) setLadowanie(false);
      }
    }

    void wczytajRaport();
    return () => {
      aktywny = false;
      if (utworzonyUrl) URL.revokeObjectURL(utworzonyUrl);
    };
  }, [nazwaPliku]);

  useEffect(() => {
    if (!powiadomienie) return;
    const uchwyt = window.setTimeout(() => setPowiadomienie(null), 4000);
    return () => window.clearTimeout(uchwyt);
  }, [powiadomienie]);

  async function obsluzUsuwanie() {
    if (!nazwaPliku) return;
    try {
      await usunRaport(nazwaPliku);
      nawigacja("/raporty");
    } catch (bladUsuwania) {
      console.error("Błąd podczas usuwania raportu:", bladUsuwania);
      setPowiadomienie("Nie udało się usunąć raportu.");
    }
  }

  async function obsluzPobieranie() {
    if (!nazwaPliku) return;
    setPobieranie(true);
    try {
      await pobierzRaportDoPobrane(nazwaPliku);
      setPowiadomienie(`Zapisano plik „${nazwaPliku}” w folderze Pobrane.`);
    } catch (bladPobierania) {
      console.error("Błąd podczas pobierania raportu:", bladPobierania);
      setPowiadomienie("Nie udało się zapisać raportu w folderze Pobrane.");
    } finally {
      setPobieranie(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        {powiadomienie && (
          <div
            aria-live="polite"
            className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3.5 text-sm font-medium text-white shadow-2xl"
          >
            {powiadomienie}
            <button
              aria-label="Zamknij powiadomienie"
              className="text-slate-400 hover:text-white"
              onClick={() => setPowiadomienie(null)}
              type="button"
            >
              ×
            </button>
          </div>
        )}

        <header className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Link
              aria-label="Wróć do raportów"
              className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100"
              to="/raporty"
            >
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="m10 19-7-7 7-7M3 12h18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {nazwaPliku ?? "Raport"}
              </h1>
              <p className="text-xs text-slate-500">
                Podgląd wygenerowanego raportu PDF
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-50"
              disabled={pobieranie || !urlPdf}
              onClick={() => void obsluzPobieranie()}
              type="button"
            >
              {pobieranie ? "Pobieranie..." : "Pobierz PDF"}
            </button>
            <button
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-700"
              onClick={() => setPokazPotwierdzenie(true)}
              type="button"
            >
              Usuń PDF
            </button>
          </div>
        </header>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
          {ladowanie ? (
            <p className="p-12 text-center text-slate-500">
              Ładowanie podglądu...
            </p>
          ) : blad ? (
            <p
              aria-live="polite"
              className="p-12 text-center text-red-600"
            >
              {blad}
            </p>
          ) : urlPdf ? (
            <iframe
              className="h-[75vh] w-full rounded-lg border-0"
              src={urlPdf}
              title={`Podgląd raportu ${nazwaPliku ?? ""}`}
            />
          ) : null}
        </section>
      </div>

      {pokazPotwierdzenie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 className="mb-2 text-lg font-bold text-slate-900">
              Usunąć raport?
            </h2>
            <p className="mb-6 text-sm text-slate-600">
              Czy na pewno chcesz usunąć plik{" "}
              <span className="font-semibold text-slate-800">
                {nazwaPliku}
              </span>
              ? Tej operacji nie można cofnąć.
            </p>
            <div className="flex justify-end gap-3">
              <button
                className="cursor-pointer rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200"
                onClick={() => setPokazPotwierdzenie(false)}
                type="button"
              >
                Anuluj
              </button>
              <button
                className="cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
                onClick={() => void obsluzUsuwanie()}
                type="button"
              >
                Tak, usuń
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
