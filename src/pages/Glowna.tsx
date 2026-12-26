// Strona główna - rout: /

import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { bazaDanych, inicjalizujBazeDanych } from "../db/polaczenie";
import { fanfiki, ksiazki } from "../db/schemat";
import {
  DOMYSLNE_USTAWIENIA_AO3,
  NAZWY_MIESIECY,
  odczytajUstawieniaAO3,
  POZIOMY_PIKANTNOSCI,
  type UstawieniaAO3,
} from "../scripts/ao3";
import { odczytajCelRoczny } from "../scripts/celRoczny";

type Ksiazka = typeof ksiazki.$inferSelect;
type Fanfik = typeof fanfiki.$inferSelect;

export default function Glowna() {
  const [czyMenuOtwarte, setCzyMenuOtwarte] = useState(false);
  const [ksiazkiZBazy, setKsiazkiZBazy] = useState<Ksiazka[]>([]);
  const [fanfikiZBazy, setFanfikiZBazy] = useState<Fanfik[]>([]);
  const [ustawieniaAO3, setUstawieniaAO3] = useState<UstawieniaAO3>(
    DOMYSLNE_USTAWIENIA_AO3,
  );
  const [ladowanie, setLadowanie] = useState(true);
  const [blad, setBlad] = useState<string | null>(null);
  const [celRoczny, setCelRoczny] = useState<number | null>(null);
  const [bladCeluRocznego, setBladCeluRocznego] = useState<string | null>(null);
  const rok = new Date().getFullYear();

  useEffect(() => {
    async function zaladujDane() {
      try {
        await inicjalizujBazeDanych();
        const [wynikiKsiazek, wynikiFanfikow] = await Promise.all([
          bazaDanych.select().from(ksiazki),
          bazaDanych.select().from(fanfiki),
        ]);
        setKsiazkiZBazy(wynikiKsiazek);
        setFanfikiZBazy(wynikiFanfikow);
        setUstawieniaAO3(odczytajUstawieniaAO3());
      } catch (bladLadowania) {
        console.error("Błąd podczas ładowania książek:", bladLadowania);
        setBlad("Nie udało się załadować danych strony głównej.");
      } finally {
        setLadowanie(false);
      }
    }

    void zaladujDane();
  }, []);

  useEffect(() => {
    try {
      setCelRoczny(odczytajCelRoczny(rok));
    } catch (bladOdczytu) {
      console.error("Błąd podczas odczytywania celu rocznego:", bladOdczytu);
      setBladCeluRocznego("Nie udało się odczytać celu rocznego.");
    }
  }, [rok]);

  const obecnyRok = new Date().getFullYear();
  const ksiazkiZObecnegoRoku = ksiazkiZBazy.filter((ksiazka) =>
    ksiazka.przeczytano.startsWith(`${obecnyRok}-`),
  );
  const iloscKsiazek = ksiazkiZObecnegoRoku.length;
  const lacznaIloscKsiazek = ksiazkiZBazy.length;
  const widoczneFanfiki = ustawieniaAO3.pokazywacFanfiki
    ? fanfikiZBazy
    : [];
  const przeczytaneWtymRoku = ksiazkiZBazy.filter((ksiazka) =>
    ksiazka.przeczytano.startsWith(`${rok}-`),
  ).length;
  const postepWyzwania =
    celRoczny === null
      ? 0
      : Math.round((przeczytaneWtymRoku / celRoczny) * 100);
  const wypelnieniePaskaWyzwania = Math.min(postepWyzwania, 100);
  const sumaStronKsiazekZObecnegoRoku = ksiazkiZObecnegoRoku.reduce(
    (suma, ksiazka) => suma + (ksiazka.strony ?? 0),
    0,
  );
  const lacznaSumaStronKsiazek = ksiazkiZBazy.reduce(
    (suma, ksiazka) => suma + (ksiazka.strony ?? 0),
    0,
  );
  const ksiazkiPosortowaneWedlugRoku = [...ksiazkiZBazy].sort((a, b) => {
    const rokA = a.przeczytano.slice(0, 4);
    const rokB = b.przeczytano.slice(0, 4);
    return rokB.localeCompare(rokA) || b.id - a.id;
  });

  return (
    <div style={{ padding: "1rem" }} className="relative">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-5xl font-bold text-primary-900">
          bookoteka <span className="text-blue-800">blue</span>
        </h1>
        
        {/* Przycisk menu */}
        <div className="relative">
          <button 
            type="button"
            onClick={() => setCzyMenuOtwarte(!czyMenuOtwarte)}
            className="p-2.5 text-primary-700 hover:text-primary-900 hover:bg-primary-100 rounded-xl transition-colors cursor-pointer border border-primary-200 bg-primary-50 shadow-xs flex items-center justify-center"
            title="Menu"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24" 
              strokeWidth={1.75} 
              stroke="currentColor" 
              className="w-7 h-7"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" 
              />
            </svg>
          </button>

          <ModalMenu
            otwarte={czyMenuOtwarte}
            onClose={() => setCzyMenuOtwarte(false)}
            pokazywacFanfiki={ustawieniaAO3.pokazywacFanfiki}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-primary-50 p-5 rounded-xl border border-primary-100 shadow-sm">
          <span className="text-sm font-medium text-gray-500 uppercase tracking-wider block">
            Przeczytane książki {obecnyRok}
          </span>
          <span className="text-3xl font-extrabold text-primary-600">
            {iloscKsiazek}
          </span>
          <span className="mt-1 block text-xs text-gray-500">
            Łącznie zarejestrowano: {lacznaIloscKsiazek}
          </span>
        </div>

        <div className="bg-primary-50 p-5 rounded-xl border border-primary-100 shadow-sm">
          <span className="text-sm font-medium text-gray-500 uppercase tracking-wider block">
            Suma przeczytanych stron {obecnyRok}
          </span>
          <span className="text-3xl font-extrabold text-primary-600">
            {sumaStronKsiazekZObecnegoRoku.toLocaleString("pl-PL")}
          </span>
          <span className="mt-1 block text-xs text-gray-500">
            Łącznie zarejestrowano stron: {lacznaSumaStronKsiazek.toLocaleString("pl-PL")}
          </span>
        </div>
      </div>

      <section className="mb-6 overflow-hidden rounded-xl border border-primary-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-primary-100 bg-primary-50/70 px-6 py-4">
          <h2 className="text-xl font-bold text-primary-900">
            Wyzwanie czytelnicze {rok}
          </h2>
          {celRoczny !== null && (
            <span className="text-sm font-medium text-slate-600">
              {przeczytaneWtymRoku} z {celRoczny} książek · {postepWyzwania}%
            </span>
          )}
        </div>

        <div className="p-6">
          <div
            aria-label={
              celRoczny === null
                ? "Brak ustawionego celu rocznego"
                : `Postęp wyzwania: ${postepWyzwania}%`
            }
            className="h-3 overflow-hidden rounded-full bg-primary-100"
            role="progressbar"
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={wypelnieniePaskaWyzwania}
          >
            <div
              className="h-full rounded-full bg-primary-600 transition-all"
              style={{ width: `${wypelnieniePaskaWyzwania}%` }}
            />
          </div>
          {bladCeluRocznego ? (
            <p aria-live="polite" className="mt-2 text-sm text-red-600">
              {bladCeluRocznego}
            </p>
          ) : celRoczny === null ? (
            <p className="mt-2 text-sm text-slate-600">
              <Link
                className="font-medium text-primary-700 hover:underline"
                to="/ustawienia/wyzwanie-roczne"
              >
                Ustaw liczbę książek do przeczytania w tym roku.
              </Link>
            </p>
          ) : null}
        </div>
      </section>

      <div className="mt-10 bg-white rounded-xl border border-primary-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-primary-100 flex items-center justify-between bg-primary-50/70">
          <h2 className="text-xl font-bold text-primary-900">
            Przeczytane książki
          </h2>
          <span className="text-xs font-semibold px-2.5 py-1 bg-primary-100 text-primary-800 rounded-full">
            Łącznie: {lacznaIloscKsiazek}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-primary-100 text-primary-700 bg-primary-50/30">
                <th className="py-3 px-6 font-semibold">Tytuł</th>
                <th className="py-3 px-6 font-semibold">Autor</th>
                <th className="py-3 px-6 font-semibold">Ocena</th>
                <th className="py-3 px-6 font-semibold">Język</th>
                <th className="py-3 px-6 font-semibold">Strony</th>
                <th className="py-3 px-6 font-semibold text-right">Akcje</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ladowanie ? (
                <tr>
                  <td className="px-6 py-6 text-center text-slate-500" colSpan={6}>
                    Ładowanie książek...
                  </td>
                </tr>
              ) : blad ? (
                <tr>
                  <td className="px-6 py-6 text-center text-red-600" colSpan={6}>
                    {blad}
                  </td>
                </tr>
              ) : ksiazkiZBazy.length === 0 ? (
                <tr>
                  <td className="px-6 py-6 text-center text-slate-500" colSpan={6}>
                    Brak książek w bazie.
                  </td>
                </tr>
              ) : (
                ksiazkiPosortowaneWedlugRoku.map((ksiazka, index) => {
                  const rokKsiazki = ksiazka.przeczytano.slice(0, 4);
                  const poprzedniRok =
                    index > 0
                      ? ksiazkiPosortowaneWedlugRoku[index - 1].przeczytano.slice(0, 4)
                      : null;

                  return (
                    <Fragment key={ksiazka.id}>
                      {rokKsiazki !== poprzedniRok && (
                        <tr>
                          <td colSpan={6} className="pt-3">
                            <div className="flex items-end">
                              <span className="h-0.5 w-6 shrink-0 rounded-full bg-primary-600" />
                              <span className="rounded-t-xl bg-primary-600 px-4 pb-0.5 pt-1.5 text-xs font-bold leading-none text-white">
                                {rokKsiazki || "Brak daty"}
                              </span>
                              <span className="h-0.5 flex-1 rounded-full bg-primary-600" />
                            </div>
                          </td>
                        </tr>
                      )}
                      <tr className="transition-colors hover:bg-primary-50/60">
                        <td className="py-3.5 px-6 text-slate-600">{ksiazka.tytul ?? "—"}</td>
                        <td className="py-3.5 px-6 text-slate-600">{ksiazka.autor ?? "—"}</td>
                        <td className="py-3.5 px-6 text-slate-600 font-semibold">{ksiazka.ocena ?? "—"}⭐️</td>
                        <td className="py-3.5 px-6 text-slate-600">{ksiazka.jezyk ?? "—"}</td>
                        <td className="py-3.5 px-6 text-slate-600">{ksiazka.strony?.toLocaleString("pl-PL") ?? "—"}</td>
                        <td className="py-3.5 px-6 text-right">
                          <Link to={`/ksiazka/${ksiazka.id}`} className="text-primary-600 hover:text-primary-900 font-medium text-xs cursor-pointer">Pokaż</Link>
                        </td>
                      </tr>
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {ustawieniaAO3.pokazywacFanfiki && (
        <TabelaFanfikow
          blad={blad}
          fanfiki={widoczneFanfiki}
          ladowanie={ladowanie}
        />
      )}
    </div>
  );
}

function TabelaFanfikow({
  blad,
  fanfiki,
  ladowanie,
}: {
  blad: string | null;
  fanfiki: Fanfik[];
  ladowanie: boolean;
}) {
  return (
    <section className="mt-6 overflow-hidden rounded-xl border border-red-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-red-200 bg-red-50/70 px-6 py-4">
        <h2 className="text-xl font-bold text-[#990000]">
          Przeczytane fanfiki
        </h2>
        <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-[#990000]">
          Łącznie: {fanfiki.length}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-red-100 bg-red-50/30 text-[#990000]">
              <th className="px-6 py-3 font-semibold">Tytuł</th>
              <th className="px-6 py-3 font-semibold">Autor</th>
              <th className="px-6 py-3 font-semibold">Fandom</th>
              <th className="px-6 py-3 font-semibold">Miesiąc</th>
              <th className="px-6 py-3 font-semibold">Rok</th>
              <th className="px-6 py-3 font-semibold">Ocena</th>
              <th className="px-6 py-3 font-semibold">Poziom pikantności</th>
              <th className="px-6 py-3 text-right font-semibold">Akcje</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-red-50">
            {ladowanie ? (
              <tr>
                <td
                  className="px-6 py-6 text-center text-slate-500"
                  colSpan={8}
                >
                  Ładowanie fanfików...
                </td>
              </tr>
            ) : blad ? (
              <tr>
                <td className="px-6 py-6 text-center text-red-600" colSpan={8}>
                  {blad}
                </td>
              </tr>
            ) : fanfiki.length === 0 ? (
              <tr>
                <td
                  className="px-6 py-6 text-center text-slate-500"
                  colSpan={8}
                >
                  Brak fanfików w bazie.
                </td>
              </tr>
            ) : (
              fanfiki.map((fanfik) => (
                <tr
                  className="transition-colors hover:bg-red-50/60"
                  key={fanfik.id}
                >
                  <td className="px-6 py-3.5 text-slate-700">
                    {fanfik.tytul}
                  </td>
                  <td className="px-6 py-3.5 text-slate-600">
                    {fanfik.autor}
                  </td>
                  <td className="px-6 py-3.5 text-slate-600">
                    {fanfik.fandom}
                  </td>
                  <td className="px-6 py-3.5 text-slate-600">
                    {NAZWY_MIESIECY[fanfik.miesiac - 1]}
                  </td>
                  <td className="px-6 py-3.5 text-slate-600">{fanfik.rok}</td>
                  <td className="px-6 py-3.5 font-semibold text-[#990000]">
                    {fanfik.ocena}/10 ⭐
                  </td>
                  <td className="px-6 py-3.5 text-slate-600">
                    {POZIOMY_PIKANTNOSCI.find(
                      ({ wartosc }) =>
                        wartosc === fanfik.poziomPikantnosci,
                    )?.etykieta ?? fanfik.poziomPikantnosci}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <Link
                      className="text-xs font-medium text-[#990000] hover:text-[#7a0000]"
                      to={`/ao3/${fanfik.id}`}
                    >
                      Pokaż
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// Osobna funkcja (komponent) z modalem menu w tym samym pliku
interface ModalMenuProps {
  otwarte: boolean;
  onClose: () => void;
  pokazywacFanfiki: boolean;
}

function ModalMenu({
  otwarte,
  onClose,
  pokazywacFanfiki,
}: ModalMenuProps) {
  if (!otwarte) return null;

  return (
    <>
      <div 
        className="fixed inset-0 z-40 bg-black/10" 
        onClick={onClose} 
      />
      <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
        <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
          Menu
        </div>
        <div className="flex flex-col py-1">
          <Link
            to='/'
            onClick={onClose} 
            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-primary-50 transition-colors cursor-pointer"
          >
            Strona główna
          </Link>
          <Link
            to='/dodaj'
            onClick={onClose} 
            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-primary-50 transition-colors cursor-pointer"
          >
            Dodaj książkę
          </Link>
          {pokazywacFanfiki && (
            <Link
              to="/ao3/dodaj"
              onClick={onClose}
              className="w-full text-left px-4 py-2 text-sm text-[#990000] hover:bg-red-50 transition-colors cursor-pointer"
            >
              Dodaj fanfik
            </Link>
          )}
          <Link
            to='/wykresy'
            onClick={onClose}
            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-primary-50 transition-colors cursor-pointer"
          >
            Wykresy
          </Link>
          <Link
            to='/raporty'
            onClick={onClose}
            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-primary-50 transition-colors cursor-pointer"
          >
            Raporty
          </Link>
          <Link
            to='/ustawienia'
            onClick={onClose} 
            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-primary-50 transition-colors cursor-pointer"
          >
            Ustawienia
          </Link>
        </div>
      </div>
    </>
  );
}