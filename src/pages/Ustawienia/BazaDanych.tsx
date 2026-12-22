import { useState } from "react";

import {
  zaimportujBazeDanych,
  wyeksportujBazeDanych,
} from "../../db/kopie";

export default function BazaDanych() {
  const [operacjaTrwa, setOperacjaTrwa] = useState(false);
  const [komunikat, setKomunikat] = useState<{
    typ: "sukces" | "blad";
    tekst: string;
  } | null>(null);

  async function obsluzEksport(): Promise<void> {
    setOperacjaTrwa(true);
    setKomunikat(null);

    try {
      const wyeksportowano = await wyeksportujBazeDanych();
      if (wyeksportowano) {
        setKomunikat({
          typ: "sukces",
          tekst: "Kopia bazy danych została zapisana.",
        });
      }
    } catch (blad) {
      console.error("Błąd eksportu bazy danych:", blad);
      setKomunikat({
        typ: "blad",
        tekst: "Nie udało się wyeksportować bazy danych.",
      });
    } finally {
      setOperacjaTrwa(false);
    }
  }

  async function obsluzImport(): Promise<void> {
    setOperacjaTrwa(true);
    setKomunikat(null);

    try {
      const zaimportowano = await zaimportujBazeDanych();
      if (zaimportowano) {
        setKomunikat({
          typ: "sukces",
          tekst: "Baza danych została zaimportowana. Aplikacja odświeży się za chwilę.",
        });
        window.setTimeout(() => window.location.reload(), 1200);
      }
    } catch (blad) {
      console.error("Błąd importu bazy danych:", blad);
      setKomunikat({
        typ: "blad",
        tekst:
          "Nie udało się dokończyć importu. Sprawdź plik bazy danych i w razie potrzeby przywróć kopię zapasową.",
      });
    } finally {
      setOperacjaTrwa(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl text-primary-800">Baza danych</h1>
        <p className="mt-1 text-sm text-slate-500">
          Zapisz kopię zapasową lub wczytaj bazę danych SQLite.
        </p>
      </div>

      {komunikat && (
        <div
          aria-live="polite"
          className={`rounded-xl border p-4 text-sm ${
            komunikat.typ === "sukces"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
          role={komunikat.typ === "blad" ? "alert" : "status"}
        >
          {komunikat.tekst}
        </div>
      )}

      <section className="flex flex-col items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-6">
        <div>
          <h2 className="font-semibold text-slate-800">Eksport bazy danych</h2>
          <p className="text-sm text-slate-500">
            Zapisz kompletną kopię bazy jako plik blue.db.
          </p>
        </div>
        <button
          className="rounded-xl bg-primary-600 px-5 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-primary-700 disabled:opacity-50"
          disabled={operacjaTrwa}
          onClick={obsluzEksport}
          type="button"
        >
          {operacjaTrwa ? "Przetwarzanie..." : "Eksportuj bazę danych"}
        </button>
      </section>

      <section className="flex flex-col items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-6">
        <div>
          <h2 className="font-semibold text-slate-800">Import bazy danych</h2>
          <p className="text-sm text-slate-500">
            Import zastąpi obecną bazę. Wybierz prawidłowy plik SQLite (.db);
            nazwa zapisanej bazy w aplikacji pozostanie blue.db.
          </p>
        </div>
        <button
          className="rounded-xl bg-primary-600 px-5 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-primary-700 disabled:opacity-50"
          disabled={operacjaTrwa}
          onClick={obsluzImport}
          type="button"
        >
          {operacjaTrwa ? "Przetwarzanie..." : "Wybierz bazę do importu"}
        </button>
      </section>
    </div>
  );
}
