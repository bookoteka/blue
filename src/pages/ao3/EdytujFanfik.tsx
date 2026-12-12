import { eq } from "drizzle-orm";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { bazaDanych, inicjalizujBazeDanych } from "../../db/polaczenie";
import { fanfiki, fanfikiTagi, tagi } from "../../db/schemat";
import {
  obliczStronyFanfika,
  NAZWY_MIESIECY,
  odczytajUstawieniaAO3,
  POZIOMY_PIKANTNOSCI,
} from "../../scripts/ao3";

type Fanfik = typeof fanfiki.$inferSelect;

const klasyPola =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-[#990000] focus:outline-none focus:ring-2 focus:ring-[#990000] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";

export default function EdytujFanfik() {
  const { id } = useParams<{ id: string }>();
  const nawigacja = useNavigate();
  const [fanfik, setFanfik] = useState<Fanfik | null>(null);
  const [listaTagow, setListaTagow] = useState<{ id: number; nazwa: string }[]>(
    [],
  );
  const [wybraneTagi, setWybraneTagi] = useState<number[]>([]);
  const [ladowanie, setLadowanie] = useState(true);
  const [zapisywanie, setZapisywanie] = useState(false);
  const [blad, setBlad] = useState<string | null>(null);

  useEffect(() => {
    let aktywny = true;
    const idFanfika = Number(id);

    async function zaladujDane() {
      if (!id || !Number.isSafeInteger(idFanfika) || idFanfika <= 0) {
        setBlad("Nieprawidłowy identyfikator fanfika.");
        setLadowanie(false);
        return;
      }

      try {
        await inicjalizujBazeDanych();
        const [wynikiFanfika, tagiFanfika, wszystkieTagi] = await Promise.all([
          bazaDanych
            .select()
            .from(fanfiki)
            .where(eq(fanfiki.id, idFanfika))
            .limit(1),
          bazaDanych
            .select({ tagId: fanfikiTagi.tagId })
            .from(fanfikiTagi)
            .where(eq(fanfikiTagi.fanfikId, idFanfika)),
          bazaDanych.select({ id: tagi.id, nazwa: tagi.nazwa }).from(tagi),
        ]);
        const znalezionyFanfik = wynikiFanfika[0];
        if (!znalezionyFanfik) {
          throw new Error("Nie znaleziono fanfika.");
        }

        if (!aktywny) return;
        setFanfik(znalezionyFanfik);
        setWybraneTagi(tagiFanfika.map(({ tagId }) => tagId));
        setListaTagow(wszystkieTagi);
      } catch (bladLadowania) {
        console.error("Błąd podczas ładowania fanfika do edycji:", bladLadowania);
        if (aktywny) {
          setBlad("Nie udało się załadować fanfika. Spróbuj ponownie.");
        }
      } finally {
        if (aktywny) setLadowanie(false);
      }
    }

    void zaladujDane();
    return () => {
      aktywny = false;
    };
  }, [id]);

  async function obsluzZapis(zdarzenie: FormEvent<HTMLFormElement>) {
    zdarzenie.preventDefault();
    setBlad(null);
    if (!fanfik) return;

    const formularz = new FormData(zdarzenie.currentTarget);
    const liczbaSlow = Number(formularz.get("liczbaSlow"));
    const ocena = Number(formularz.get("ocena"));
    const miesiac = Number(formularz.get("miesiac"));
    const rok = Number(formularz.get("rok"));
    const tytul = String(formularz.get("tytul") ?? "");
    const autor = String(formularz.get("autor") ?? "");
    const fandom = String(formularz.get("fandom") ?? "");
    const link = String(formularz.get("link") ?? "");
    const poziomPikantnosci = POZIOMY_PIKANTNOSCI.find(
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
      !poziomPikantnosci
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
    try {
      await inicjalizujBazeDanych();
      const { wyznacznik } = odczytajUstawieniaAO3();
      await bazaDanych
        .update(fanfiki)
        .set({
          tytul: tytul.trim(),
          autor: autor.trim(),
          liczbaSlow,
          ocena,
          fandom,
          poziomPikantnosci,
          miesiac,
          rok,
          link,
          strony: obliczStronyFanfika(liczbaSlow, wyznacznik),
        })
        .where(eq(fanfiki.id, fanfik.id));

      await bazaDanych
        .delete(fanfikiTagi)
        .where(eq(fanfikiTagi.fanfikId, fanfik.id));

      if (wybraneTagi.length > 0) {
        await bazaDanych.insert(fanfikiTagi).values(
          wybraneTagi.map((tagId) => ({
            fanfikId: fanfik.id,
            tagId,
          })),
        );
      }

      nawigacja(`/ao3/${fanfik.id}`);
    } catch (bladZapisu) {
      console.error("Błąd podczas aktualizowania fanfika:", bladZapisu);
      setBlad("Nie udało się zapisać zmian. Spróbuj ponownie.");
    } finally {
      setZapisywanie(false);
    }
  }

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
      <div className="mx-auto max-w-2xl rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h1 className="mb-6 text-3xl font-bold text-[#990000]">
          Edytuj fanfik
        </h1>

        <form
          className="space-y-5"
          onSubmit={(zdarzenie) => void obsluzZapis(zdarzenie)}
        >
          <div>
            <label htmlFor="ao3-tytul">Tytuł:</label>
            <input
              className={klasyPola}
              defaultValue={fanfik.tytul}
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
              defaultValue={fanfik.autor}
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
              defaultValue={fanfik.liczbaSlow}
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
              defaultValue={String(fanfik.ocena)}
              disabled={zapisywanie}
              id="ao3-ocena"
              name="ocena"
              required
            >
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
              defaultValue={fanfik.fandom}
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
              defaultValue={String(fanfik.miesiac)}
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
              defaultValue={fanfik.rok}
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
              defaultValue={fanfik.poziomPikantnosci}
              disabled={zapisywanie}
              id="ao3-poziom-pikantnosci"
              name="poziomPikantnosci"
              required
            >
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
              defaultValue={fanfik.link}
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
            {listaTagow.length === 0 ? (
              <p className="text-sm text-slate-500">Brak dostępnych tagów.</p>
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
                              : poprzednie.filter((idTagu) => idTagu !== tag.id),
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

          <hr className="border-slate-200" />
          <div className="flex flex-col items-center gap-3 pt-1 sm:flex-row">
            <button
              className="w-full rounded-lg bg-[#990000] px-6 py-2.5 text-center text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#7a0000] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              disabled={zapisywanie}
              type="submit"
            >
              {zapisywanie ? "Zapisywanie..." : "Zapisz zmiany"}
            </button>
            <Link
              className="w-full rounded-lg bg-slate-100 px-6 py-2.5 text-center text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 sm:w-auto"
              to={`/ao3/${fanfik.id}`}
            >
              Anuluj
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
