import { eq } from "drizzle-orm";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { bazaDanych, inicjalizujBazeDanych } from "../../db/polaczenie";
import { fanfiki, fanfikiTagi, tagi } from "../../db/schemat";
import { NAZWY_MIESIECY, POZIOMY_PIKANTNOSCI } from "../../scripts/ao3";

type Fanfik = typeof fanfiki.$inferSelect;

const klasyPola = "rounded-lg border border-slate-200 bg-slate-50 p-4";

export default function WidokFanfika() {
  const { id } = useParams<{ id: string }>();
  const nawigacja = useNavigate();
  const [fanfik, setFanfik] = useState<Fanfik | null>(null);
  const [listaTagow, setListaTagow] = useState<string[]>([]);
  const [ladowanie, setLadowanie] = useState(true);
  const [blad, setBlad] = useState<string | null>(null);
  const [pokazPotwierdzenie, setPokazPotwierdzenie] = useState(false);
  const [usuwanie, setUsuwanie] = useState(false);

  async function usunFanfik() {
    if (!fanfik) return;

    setUsuwanie(true);
    try {
      await bazaDanych
        .delete(fanfikiTagi)
        .where(eq(fanfikiTagi.fanfikId, fanfik.id));
      await bazaDanych.delete(fanfiki).where(eq(fanfiki.id, fanfik.id));
      nawigacja("/");
    } catch (bladUsuwania) {
      console.error("Błąd podczas usuwania fanfika:", bladUsuwania);
      setBlad("Nie udało się usunąć fanfika. Spróbuj ponownie.");
      setUsuwanie(false);
      setPokazPotwierdzenie(false);
    }
  }

  useEffect(() => {
    let aktywny = true;

    async function zaladujFanfik() {
      const idFanfika = Number(id);
      if (!Number.isSafeInteger(idFanfika) || idFanfika <= 0) {
        setBlad("Nieprawidłowy identyfikator fanfika.");
        setLadowanie(false);
        return;
      }

      try {
        await inicjalizujBazeDanych();
        const [wynik] = await bazaDanych
          .select()
          .from(fanfiki)
          .where(eq(fanfiki.id, idFanfika))
          .limit(1);

        if (!wynik) {
          setBlad("Nie znaleziono fanfika.");
          return;
        }

        const tagiFanfika = await bazaDanych
          .select({ nazwa: tagi.nazwa })
          .from(fanfikiTagi)
          .innerJoin(tagi, eq(fanfikiTagi.tagId, tagi.id))
          .where(eq(fanfikiTagi.fanfikId, idFanfika));

        if (aktywny) {
          setFanfik(wynik);
          setListaTagow(tagiFanfika.map(({ nazwa }) => nazwa));
        }
      } catch (bladLadowania) {
        console.error("Błąd podczas ładowania fanfika:", bladLadowania);
        if (aktywny) setBlad("Nie udało się załadować fanfika.");
      } finally {
        if (aktywny) setLadowanie(false);
      }
    }

    void zaladujFanfik();
    return () => {
      aktywny = false;
    };
  }, [id]);

  const etykietaPikantnosci =
    POZIOMY_PIKANTNOSCI.find(({ wartosc }) => wartosc === fanfik?.poziomPikantnosci)
      ?.etykieta ?? "—";

  if (ladowanie) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="font-medium text-slate-500">Ładowanie danych...</p>
      </main>
    );
  }

  if (blad && !fanfik) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-100 px-4">
        <p className="text-center text-lg font-medium text-slate-600">{blad}</p>
        <Link
          className="rounded-lg bg-[#990000] px-4 py-2 text-sm font-medium text-white hover:bg-[#7a0000]"
          to="/"
        >
          Powrót do listy
        </Link>
      </main>
    );
  }

  if (!fanfik) return null;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <header className="mb-6 border-b border-slate-200 pb-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#990000]">
              Archive of Our Own
            </p>
            <h1 className="mt-1 text-3xl font-bold text-[#990000] sm:text-4xl">
              {fanfik.tytul}
            </h1>
            <p className="mt-2 text-lg font-medium text-slate-600">
              Autor:{" "}
              <span className="font-semibold text-slate-900">
                {fanfik.autor}
              </span>
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Pole etykieta="Fandom" wartosc={fanfik.fandom} />
          <Pole
            etykieta="Miesiąc przeczytania"
            wartosc={NAZWY_MIESIECY[fanfik.miesiac - 1]}
          />
          <Pole
            etykieta="Rok przeczytania"
            wartosc={String(fanfik.rok)}
          />
          <Pole
            etykieta="Liczba słów"
            wartosc={fanfik.liczbaSlow.toLocaleString("pl-PL")}
          />
          <Pole etykieta="Ocena" wartosc={`${fanfik.ocena}/10 ⭐`} />
          <Pole etykieta="Poziom pikantności" wartosc={etykietaPikantnosci} />
        </div>

        <section className="mt-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
            Tagi
          </h2>
          <div className="flex flex-wrap gap-2">
            {listaTagow.length > 0 ? (
              listaTagow.map((tag) => (
                <span
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-[#990000]"
                  key={tag}
                >
                  {tag}
                </span>
              ))
            ) : (
              <span className="text-sm italic text-slate-500">
                Brak przypisanych tagów
              </span>
            )}
          </div>
        </section>

        {blad && (
          <p
            aria-live="polite"
            className="mt-6 rounded-lg border border-red-300 bg-red-100 p-3 text-sm text-red-700"
          >
            {blad}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              className="rounded-lg bg-[#990000] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#7a0000]"
              to={`/ao3/${fanfik.id}/edytuj`}
            >
              Edytuj
            </Link>
            <a
              className="inline-flex rounded-lg bg-[#990000] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#7a0000]"
              href={fanfik.link}
              rel="noopener noreferrer"
              target="_blank"
            >
              Otwórz fanfik w przeglądarce
            </a>
            <button
              className="rounded-lg border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={usuwanie}
              onClick={() => setPokazPotwierdzenie(true)}
              type="button"
            >
              Usuń
            </button>
          </div>
          <Link
            className="rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200"
            to="/"
          >
            Powrót do listy
          </Link>
        </div>

        {pokazPotwierdzenie && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
              <h2 className="mb-2 text-lg font-bold text-slate-900">
                Usunąć fanfik?
              </h2>
              <p className="mb-6 text-sm text-slate-600">
                Czy na pewno chcesz usunąć fanfik „{fanfik.tytul}”? Tej
                operacji nie można cofnąć.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={usuwanie}
                  onClick={() => setPokazPotwierdzenie(false)}
                  type="button"
                >
                  Anuluj
                </button>
                <button
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={usuwanie}
                  onClick={() => void usunFanfik()}
                  type="button"
                >
                  {usuwanie ? "Usuwanie..." : "Tak, usuń"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function Pole({ etykieta, wartosc }: { etykieta: string; wartosc: string }) {
  return (
    <div className={klasyPola}>
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
        {etykieta}
      </span>
      <span className="font-medium text-slate-800">{wartosc}</span>
    </div>
  );
}
