import { useEffect, useState } from "react";
import { sql } from "drizzle-orm";

import { bazaDanych, inicjalizujBazeDanych } from "../../db/polaczenie";
import { fanfiki } from "../../db/schemat";
import {
  DOMYSLNE_USTAWIENIA_AO3,
  odczytajUstawieniaAO3,
  zapiszUstawieniaAO3,
  type UstawieniaAO3 as TypUstawienAO3,
} from "../../scripts/ao3";

export default function UstawieniaAO3() {
  const [ustawienia, setUstawienia] = useState<TypUstawienAO3>(
    DOMYSLNE_USTAWIENIA_AO3,
  );
  const [wyznacznik, setWyznacznik] = useState(
    DOMYSLNE_USTAWIENIA_AO3.wyznacznik,
  );
  const [ladowanie, setLadowanie] = useState(true);
  const [pokazPotwierdzenie, setPokazPotwierdzenie] = useState(false);
  const [zapisywanie, setZapisywanie] = useState(false);
  const [blad, setBlad] = useState<string | null>(null);
  const [komunikat, setKomunikat] = useState<string | null>(null);

  useEffect(() => {
    try {
      const zapisane = odczytajUstawieniaAO3();
      setUstawienia(zapisane);
      setWyznacznik(zapisane.wyznacznik);
    } catch (bladOdczytu) {
      console.error("Błąd podczas odczytywania ustawień AO3:", bladOdczytu);
      setBlad("Nie udało się odczytać ustawień fanfików.");
    } finally {
      setLadowanie(false);
    }
  }, []);

  function obsluzZmianeWidocznosci(pokazywacFanfiki: boolean) {
    const noweUstawienia = { ...ustawienia, pokazywacFanfiki };
    setBlad(null);
    setKomunikat(null);
    try {
      zapiszUstawieniaAO3(noweUstawienia);
      setUstawienia(noweUstawienia);
      setKomunikat(
        pokazywacFanfiki
          ? "Tabela fanfików i ich udział w licznikach są włączone."
          : "Tabela fanfików i ich udział w licznikach są wyłączone.",
      );
    } catch (bladZapisu) {
      console.error("Błąd podczas zapisywania ustawień AO3:", bladZapisu);
      setBlad("Nie udało się zapisać ustawienia widoczności fanfików.");
    }
  }

  async function obsluzPotwierdzenieZmiany() {
    setZapisywanie(true);
    setBlad(null);
    setKomunikat(null);
    const poprzednieUstawienia = ustawienia;
    const noweUstawienia = { ...ustawienia, wyznacznik };

    try {
      zapiszUstawieniaAO3(noweUstawienia);
      await inicjalizujBazeDanych();
      await bazaDanych.update(fanfiki).set({
        strony: sql`CAST(1.0 * ${fanfiki.liczbaSlow} / ${wyznacznik} + 0.5 AS INTEGER)`,
      });
      setUstawienia(noweUstawienia);
      setPokazPotwierdzenie(false);
      setKomunikat(
        `Wyznacznik ${wyznacznik} słów na stronę został zapisany. Strony fanfików przeliczono ponownie.`,
      );
    } catch (bladZapisu) {
      console.error("Błąd podczas zmiany wyznacznika AO3:", bladZapisu);
      try {
        zapiszUstawieniaAO3(poprzednieUstawienia);
      } catch (bladPrzywrocenia) {
        console.error(
          "Nie udało się przywrócić poprzednich ustawień AO3:",
          bladPrzywrocenia,
        );
      }
      setBlad(
        "Nie udało się zmienić wyznacznika ani przeliczyć stron fanfików.",
      );
    } finally {
      setZapisywanie(false);
    }
  }

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-primary-900">Fanfiki AO3</h2>

      <div className="mb-8 rounded-xl border border-slate-200 p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-slate-900" id="etykieta-toggle-ao3">
              Pokazuj fanfiki
            </p>
            <p
              className="mt-1 text-sm text-slate-600"
              id="opis-toggle-ao3"
            >
              Steruje widocznością treści fanfików na stronie głównej, w
              raportach i na wykresach oraz ich udziałem w licznikach pozycji i
              stron.
            </p>
          </div>
          <button
            aria-checked={ustawienia.pokazywacFanfiki}
            aria-describedby="opis-toggle-ao3"
            aria-labelledby="etykieta-toggle-ao3"
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#990000] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
              ustawienia.pokazywacFanfiki ? "bg-[#990000]" : "bg-slate-300"
            }`}
            disabled={ladowanie || zapisywanie}
            onClick={() =>
              obsluzZmianeWidocznosci(!ustawienia.pokazywacFanfiki)
            }
            role="switch"
            type="button"
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                ustawienia.pokazywacFanfiki
                  ? "translate-x-6"
                  : "translate-x-1"
              }`}
            />
          </button>
        </div>
        <p className="mt-2 text-right text-xs font-medium text-slate-500">
          {ustawienia.pokazywacFanfiki ? "Włączone" : "Wyłączone"}
        </p>
      </div>

      <section>
        <h3 className="mb-2 text-lg font-semibold text-slate-900">
          Wyznacznik stron
        </h3>
        <p className="mb-5 text-sm text-slate-600">
          Liczba słów przypadająca na stronę. Zmiana przelicza strony wszystkich
          fanfików.
        </p>
        <label
          className="mb-2 flex items-center justify-between font-medium text-slate-700"
          htmlFor="wyznacznik-ao3"
        >
          <span>Słów na stronę</span>
          <output htmlFor="wyznacznik-ao3">{wyznacznik}</output>
        </label>
        <input
          className="w-full accent-[#990000]"
          disabled={ladowanie || zapisywanie}
          id="wyznacznik-ao3"
          max={300}
          min={250}
          step={5}
          onChange={(zdarzenie) => setWyznacznik(Number(zdarzenie.target.value))}
          type="range"
          value={wyznacznik}
        />
        <div className="flex justify-between text-xs text-slate-500">
          <span>250</span>
          <span>300</span>
        </div>
        <button
          className="mt-5 rounded-lg bg-[#990000] px-5 py-2 font-medium text-white transition-colors hover:bg-[#7a0000] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={
            ladowanie || zapisywanie || wyznacznik === ustawienia.wyznacznik
          }
          onClick={() => setPokazPotwierdzenie(true)}
          type="button"
        >
          Zmień wyznacznik
        </button>
      </section>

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

      {pokazPotwierdzenie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <section
            aria-labelledby="potwierdzenie-wyznacznika"
            aria-modal="true"
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
            role="dialog"
          >
            <h3
              className="mb-2 text-lg font-bold text-slate-900"
              id="potwierdzenie-wyznacznika"
            >
              Zmienić wyznacznik?
            </h3>
            <p className="mb-6 text-sm text-slate-600">
              Wszystkie zapisane fanfiki zostaną przeliczone według wartości{" "}
              <strong>{wyznacznik} słów na stronę</strong>. Zmieni to ich
              liczbę stron oraz sumy stron i udział fanfików w wykresie stron.
              Nie zmieni liczby pozycji, wyzwania czytelniczego ani statystyk
              ocen.
            </p>
            <div className="flex justify-end gap-3">
              <button
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-50"
                disabled={zapisywanie}
                onClick={() => setPokazPotwierdzenie(false)}
                type="button"
              >
                Anuluj
              </button>
              <button
                className="rounded-lg bg-[#990000] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#7a0000] disabled:opacity-50"
                disabled={zapisywanie}
                onClick={() => void obsluzPotwierdzenieZmiany()}
                type="button"
              >
                {zapisywanie ? "Przeliczanie..." : "Potwierdź zmianę"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
