// Strona wyzwania czytelniczego - rout: /ustawienia/wyzwanie-roczne

import { useEffect, useState, type FormEvent } from "react";

import { odczytajCelRoczny, zapiszCelRoczny } from "../../scripts/celRoczny";

export default function WyzwanieRoczne() {
  const rok = new Date().getFullYear();
  const [liczbaKsiazek, setLiczbaKsiazek] = useState("");
  const [blad, setBlad] = useState<string | null>(null);
  const [komunikat, setKomunikat] = useState<string | null>(null);

  useEffect(() => {
    try {
      const cel = odczytajCelRoczny(rok);
      if (cel !== null) {
        setLiczbaKsiazek(String(cel));
      }
    } catch (bladOdczytu) {
      console.error("Błąd podczas odczytywania celu rocznego:", bladOdczytu);
      setBlad("Nie udało się odczytać celu rocznego. Ustaw go ponownie.");
    }
  }, [rok]);

  function obsluzZapis(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBlad(null);
    setKomunikat(null);

    const cel = Number(liczbaKsiazek);
    if (!Number.isSafeInteger(cel) || cel <= 0) {
      setBlad("Podaj dodatnią, całkowitą liczbę książek.");
      return;
    }

    try {
      zapiszCelRoczny(rok, cel);
      setKomunikat(`Cel na ${rok} rok został zapisany.`);
    } catch (bladZapisu) {
      console.error("Błąd podczas zapisywania celu rocznego:", bladZapisu);
      setBlad("Nie udało się zapisać celu rocznego. Spróbuj ponownie.");
    }
  }

  return (
    <div>
      <h2 className="mb-2 text-2xl font-bold text-primary-900">
        Wyzwanie czytelnicze {rok}
      </h2>
      <p className="mb-6 text-slate-600">
        Ustal, ile książek chcesz przeczytać w tym roku.
      </p>

      <form className="max-w-md space-y-4" onSubmit={obsluzZapis}>
        <div>
          <label
            className="mb-1 block font-medium text-slate-700"
            htmlFor="cel-roczny"
          >
            Liczba książek
          </label>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            id="cel-roczny"
            max={Number.MAX_SAFE_INTEGER}
            min="1"
            onChange={(e) => setLiczbaKsiazek(e.target.value)}
            required
            step="1"
            type="number"
            value={liczbaKsiazek}
          />
        </div>
        <button
          className="rounded-lg bg-primary-600 px-5 py-2 font-medium text-white transition-colors hover:bg-primary-700"
          type="submit"
        >
          Zapisz cel
        </button>
      </form>

      {blad && (
        <p
          aria-live="polite"
          className="mt-4 rounded-lg border border-red-300 bg-red-100 p-3 text-sm text-red-700"
        >
          {blad}
        </p>
      )}
      {komunikat && (
        <p
          aria-live="polite"
          className="mt-4 rounded-lg border border-green-300 bg-green-100 p-3 text-sm text-green-700"
        >
          {komunikat}
        </p>
      )}
    </div>
  );
}
