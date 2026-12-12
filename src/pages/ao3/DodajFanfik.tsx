import { asc, eq } from "drizzle-orm";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { bazaDanych, inicjalizujBazeDanych } from "../../db/polaczenie";
import { fanfiki, fanfikiTagi, tagi } from "../../db/schemat";
import {
  NAZWY_MIESIECY,
  obliczStronyFanfika,
  odczytajUstawieniaAO3,
  POZIOMY_PIKANTNOSCI,
} from "../../scripts/ao3";

const klasyPola =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-[#990000] focus:outline-none focus:ring-2 focus:ring-[#990000]";

export default function DodajFanfik() {
  const [listaTagow, setListaTagow] = useState<{ id: number; nazwa: string }[]>(
    [],
  );
  const [wybraneTagi, setWybraneTagi] = useState<number[]>([]);
  const [ladowanie, setLadowanie] = useState(true);
  const [zapisywanie, setZapisywanie] = useState(false);
  const [blad, setBlad] = useState<string | null>(null);
  const nawigacja = useNavigate();

  useEffect(() => {
    async function zaladujTagi() {
      try {
        await inicjalizujBazeDanych();
        const wyniki = await bazaDanych
          .select({ id: tagi.id, nazwa: tagi.nazwa })
          .from(tagi)
          .orderBy(asc(tagi.nazwa));
        setListaTagow(wyniki);
      } catch (bladLadowania) {
        console.error("Błąd podczas ładowania tagów fanfików:", bladLadowania);
        setBlad("Nie udało się załadować tagów. Spróbuj ponownie.");
      } finally {
        setLadowanie(false);
      }
    }

    void zaladujTagi();
  }, []);

  async function obsluzZapis(zdarzenie: FormEvent<HTMLFormElement>) {
    zdarzenie.preventDefault();
    setBlad(null);

    const formularz = new FormData(zdarzenie.currentTarget);
    const liczbaSlow = Number(formularz.get("liczbaSlow"));
    const ocena = Number(formularz.get("ocena"));
    const miesiac = Number(formularz.get("miesiac"));
    const rok = Number(formularz.get("rok"));
    const tytul = String(formularz.get("tytul") ?? "");
    const autor = String(formularz.get("autor") ?? "");
    const fandom = String(formularz.get("fandom") ?? "");
    const link = String(formularz.get("link") ?? "");
    const wybranyPoziomPikantnosci = POZIOMY_PIKANTNOSCI.find(
      ({ wartosc }) =>
        wartosc === String(formularz.get("poziomPikantnosci")),
    )?.wartosc;

    if (
      !Number.isSafeInteger(liczbaSlow) ||
      liczbaSlow <= 0 ||
      !Number.isInteger(ocena) ||
      ocena < 1 ||
      ocena > 10 ||
      !Number.isInteger(miesiac) ||
      miesiac < 1 ||
      miesiac > 12 ||
      !Number.isInteger(rok) ||
      rok < 1 ||
      rok > 9999 ||
      !tytul.trim() ||
      !autor.trim() ||
      !fandom.trim() ||
      !wybranyPoziomPikantnosci
    ) {
      setBlad("Uzupełnij poprawnie wszystkie wymagane pola.");
      return;
    }

    try {
      const adres = new URL(link);
      if (adres.protocol !== "http:" && adres.protocol !== "https:") {
        throw new Error("Link musi zaczynać się od http:// lub https://.");
      }
    } catch {
      setBlad("Podaj poprawny link do fanfika.");
      return;
    }

    setZapisywanie(true);
    let zapisanyFanfikId: number | null = null;

    try {
      await inicjalizujBazeDanych();
      const { wyznacznik } = odczytajUstawieniaAO3();
      const [zapisanyFanfik] = await bazaDanych
        .insert(fanfiki)
        .values({
          tytul: tytul.trim(),
          autor: autor.trim(),
          liczbaSlow,
          ocena,
          fandom,
          poziomPikantnosci: wybranyPoziomPikantnosci,
          miesiac,
          rok,
          link,
          strony: obliczStronyFanfika(liczbaSlow, wyznacznik),
        })
        .returning({ id: fanfiki.id });

      if (!zapisanyFanfik) {
        throw new Error("Nie zwrócono identyfikatora zapisanego fanfika.");
      }
      zapisanyFanfikId = zapisanyFanfik.id;

      if (wybraneTagi.length > 0) {
        await bazaDanych.insert(fanfikiTagi).values(
          wybraneTagi.map((tagId) => ({
            fanfikId: zapisanyFanfik.id,
            tagId,
          })),
        );
      }

      nawigacja(`/ao3/${zapisanyFanfik.id}`);
    } catch (bladZapisu) {
      console.error("Błąd podczas zapisywania fanfika:", bladZapisu);
      if (zapisanyFanfikId !== null) {
        try {
          await bazaDanych
            .delete(fanfiki)
            .where(eq(fanfiki.id, zapisanyFanfikId));
        } catch (bladCzyszczenia) {
          console.error(
            "Nie udało się usunąć niekompletnego fanfika:",
            bladCzyszczenia,
          );
        }
      }
      setBlad("Nie udało się zapisać fanfika. Sprawdź dane i spróbuj ponownie.");
    } finally {
      setZapisywanie(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <header className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-[#990000]">
            Dodaj fanfik AO3
          </h1>
          <Link
            className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
            to="/"
          >
            Wróć
          </Link>
        </header>

        <form
          className="space-y-5"
          onSubmit={(zdarzenie) => void obsluzZapis(zdarzenie)}
        >
          <div>
            <label htmlFor="ao3-tytul">Tytuł:</label>
            <input
              className={klasyPola}
              disabled={zapisywanie}
              id="ao3-tytul"
              name="tytul"
              required
              type="text"
            />
          </div>

          <div>
            <label htmlFor="ao3-autor">Autor:</label>
            <input
              className={klasyPola}
              disabled={zapisywanie}
              id="ao3-autor"
              name="autor"
              required
              type="text"
            />
          </div>

          <div>
            <label htmlFor="ao3-liczba-slow">Liczba słów:</label>
            <input
              className={klasyPola}
              disabled={zapisywanie}
              id="ao3-liczba-slow"
              min="1"
              name="liczbaSlow"
              required
              step="1"
              type="number"
            />
          </div>

          <div>
            <label htmlFor="ao3-ocena">Ocena:</label>
            <select
              className={`${klasyPola} bg-white`}
              defaultValue=""
              disabled={zapisywanie}
              id="ao3-ocena"
              name="ocena"
              required
            >
              <option disabled value="">
                Wybierz ocenę
              </option>
              {Array.from({ length: 10 }, (_, indeks) => indeks + 1).map(
                (ocena) => (
                  <option key={ocena} value={ocena}>
                    {ocena}/10
                  </option>
                ),
              )}
            </select>
          </div>

          <div>
            <label htmlFor="ao3-fandom">Fandom:</label>
            <input
              className={klasyPola}
              disabled={zapisywanie}
              id="ao3-fandom"
              name="fandom"
              required
              type="text"
            />
          </div>

          <div>
            <label htmlFor="ao3-miesiac">Miesiąc przeczytania:</label>
            <select
              className={`${klasyPola} bg-white`}
              defaultValue={String(new Date().getMonth() + 1)}
              disabled={zapisywanie}
              id="ao3-miesiac"
              name="miesiac"
              required
            >
              {NAZWY_MIESIECY.map((nazwa, indeks) => (
                <option key={nazwa} value={indeks + 1}>
                  {nazwa}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ao3-rok">Rok przeczytania:</label>
            <input
              className={klasyPola}
              defaultValue={new Date().getFullYear()}
              disabled={zapisywanie}
              id="ao3-rok"
              max="9999"
              min="1"
              name="rok"
              required
              step="1"
              type="number"
            />
          </div>

          <div>
            <label htmlFor="ao3-poziom-pikantnosci">Poziom pikantności:</label>
            <select
              className={`${klasyPola} bg-white`}
              defaultValue=""
              disabled={zapisywanie}
              id="ao3-poziom-pikantnosci"
              name="poziomPikantnosci"
              required
            >
              <option disabled value="">
                Wybierz poziom
              </option>
              {POZIOMY_PIKANTNOSCI.map(({ wartosc, etykieta }) => (
                <option key={wartosc} value={wartosc}>
                  {etykieta}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ao3-link">Link do fanfika:</label>
            <input
              className={klasyPola}
              disabled={zapisywanie}
              id="ao3-link"
              name="link"
              required
              type="url"
            />
          </div>

          <fieldset>
            <legend className="mb-3 font-semibold text-slate-900">
              Istniejące tagi:
            </legend>
            {ladowanie ? (
              <p className="text-sm text-slate-500">Ładowanie tagów...</p>
            ) : listaTagow.length === 0 ? (
              <p className="text-sm text-slate-500">
                Brak tagów. Możesz je dodać w ustawieniach.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {listaTagow.map((tag) => {
                  const czyWybrany = wybraneTagi.includes(tag.id);
                  return (
                    <label
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                        czyWybrany
                          ? "border-[#990000] bg-red-50 text-[#990000]"
                          : "border-slate-300 bg-slate-50 text-slate-700"
                      }`}
                      key={tag.id}
                    >
                      <input
                        checked={czyWybrany}
                        className="accent-[#990000]"
                        disabled={zapisywanie}
                        onChange={(zdarzenie) =>
                          setWybraneTagi((poprzednie) =>
                            zdarzenie.target.checked
                              ? [...poprzednie, tag.id]
                              : poprzednie.filter((id) => id !== tag.id),
                          )
                        }
                        type="checkbox"
                      />
                      {tag.nazwa}
                    </label>
                  );
                })}
              </div>
            )}
          </fieldset>

          {blad && (
            <p
              aria-live="polite"
              className="rounded-lg border border-red-300 bg-red-100 p-3 text-sm text-red-700"
            >
              {blad}
            </p>
          )}

          <button
            className="rounded-lg bg-[#990000] px-5 py-2.5 font-medium text-white hover:bg-[#7a0000] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={zapisywanie || ladowanie}
            type="submit"
          >
            {zapisywanie ? "Zapisywanie..." : "Zapisz fanfik"}
          </button>
        </form>
      </div>
    </main>
  );
}
