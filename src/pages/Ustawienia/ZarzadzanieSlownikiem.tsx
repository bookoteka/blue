// Wspólny komponent dla routów: /ustawienia/gatunki, /ustawienia/tagi, /ustawienia/jezyki

import { useEffect, useState, type FormEvent } from "react";

export interface ElementSlownika {
  id: number;
  nazwa: string;
}

interface ZarzadzanieSlownikiemProps {
  tytul: string;
  nazwaElementu: string;
  etykietaPola: string;
  tekstLadowania: string;
  tekstBrakuElementow: string;
  komunikatDodania: string;
  komunikatUsuniecia: string;
  komunikatDuplikatu: string;
  bladLadowania: string;
  bladDodawania: string;
  bladUsuwania: string;
  wczytajElementy: () => Promise<ElementSlownika[]>;
  dodajElement: (nazwa: string) => Promise<void>;
  usunElement: (element: ElementSlownika) => Promise<void>;
}

export default function ZarzadzanieSlownikiem({
  tytul,
  nazwaElementu,
  etykietaPola,
  tekstLadowania,
  tekstBrakuElementow,
  komunikatDodania,
  komunikatUsuniecia,
  komunikatDuplikatu,
  bladLadowania,
  bladDodawania,
  bladUsuwania,
  wczytajElementy,
  dodajElement,
  usunElement,
}: ZarzadzanieSlownikiemProps) {
  const [elementy, setElementy] = useState<ElementSlownika[]>([]);
  const [nazwa, setNazwa] = useState("");
  const [blad, setBlad] = useState<string | null>(null);
  const [komunikat, setKomunikat] = useState<string | null>(null);
  const [ladowanie, setLadowanie] = useState(true);
  const [zapisywanie, setZapisywanie] = useState(false);
  const [usuwanyElementId, setUsuwanyElementId] = useState<number | null>(null);

  async function odswiezElementy() {
    setElementy(await wczytajElementy());
  }

  useEffect(() => {
    async function zaladujElementy() {
      try {
        await odswiezElementy();
      } catch (bladLadowaniaElementow) {
        console.error(
          `Błąd podczas ładowania: ${tytul.toLocaleLowerCase()}:`,
          bladLadowaniaElementow,
        );
        setBlad(bladLadowania);
      } finally {
        setLadowanie(false);
      }
    }

    void zaladujElementy();
  }, []);

  async function obsluzDodanie(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const oczyszczonaNazwa = nazwa.trim();
    setBlad(null);
    setKomunikat(null);

    if (oczyszczonaNazwa.length === 0) {
      setBlad(`Podaj nazwę: ${nazwaElementu}.`);
      return;
    }

    if (
      elementy.some(
        (element) =>
          element.nazwa.toLocaleLowerCase() ===
          oczyszczonaNazwa.toLocaleLowerCase(),
      )
    ) {
      setBlad(komunikatDuplikatu);
      return;
    }

    setZapisywanie(true);
    try {
      await dodajElement(oczyszczonaNazwa);
      setNazwa("");
      await odswiezElementy();
      setKomunikat(komunikatDodania);
    } catch (bladZapisu) {
      console.error(
        `Błąd podczas dodawania: ${tytul.toLocaleLowerCase()}:`,
        bladZapisu,
      );
      setBlad(bladDodawania);
    } finally {
      setZapisywanie(false);
    }
  }

  async function obsluzUsuwanie(element: ElementSlownika) {
    setBlad(null);
    setKomunikat(null);
    setUsuwanyElementId(element.id);

    try {
      await usunElement(element);
      await odswiezElementy();
      setKomunikat(komunikatUsuniecia);
    } catch (bladUsuwaniaElementu) {
      console.error(
        `Błąd podczas usuwania: ${tytul.toLocaleLowerCase()}:`,
        bladUsuwaniaElementu,
      );
      setBlad(
        bladUsuwaniaElementu instanceof Error
          ? bladUsuwaniaElementu.message
          : bladUsuwania,
      );
    } finally {
      setUsuwanyElementId(null);
    }
  }

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-primary-900">{tytul}</h2>

      <form className="mb-6 flex flex-col gap-3 sm:flex-row" onSubmit={obsluzDodanie}>
        <label className="sr-only" htmlFor={`nazwa-${nazwaElementu}`}>
          {etykietaPola}
        </label>
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
          id={`nazwa-${nazwaElementu}`}
          onChange={(e) => setNazwa(e.target.value)}
          placeholder={`Nazwa nowego ${nazwaElementu}`}
          type="text"
          value={nazwa}
        />
        <button
          className="rounded-lg bg-primary-600 px-5 py-2 font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={zapisywanie}
          type="submit"
        >
          {zapisywanie ? "Dodawanie..." : `Dodaj ${nazwaElementu}`}
        </button>
      </form>

      {blad && (
        <p aria-live="polite" className="mb-4 rounded-lg border border-red-300 bg-red-100 p-3 text-sm text-red-700">
          {blad}
        </p>
      )}
      {komunikat && (
        <p aria-live="polite" className="mb-4 rounded-lg border border-green-300 bg-green-100 p-3 text-sm text-green-700">
          {komunikat}
        </p>
      )}

      {ladowanie ? (
        <p className="text-slate-500">{tekstLadowania}</p>
      ) : elementy.length === 0 ? (
        <p className="text-slate-500">{tekstBrakuElementow}</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {elementy.map((element) => (
            <li
              className="flex items-center justify-between gap-4 px-4 py-3"
              key={element.id}
            >
              <span className="text-slate-700">{element.nazwa}</span>
              <button
                className="text-sm font-medium text-red-600 transition-colors hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={usuwanyElementId === element.id}
                onClick={() => void obsluzUsuwanie(element)}
                type="button"
              >
                {usuwanyElementId === element.id ? "Usuwanie..." : "Usuń"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
