import { eq } from "drizzle-orm";

import { bazaDanych, inicjalizujBazeDanych } from "../db/polaczenie";
import {
  gatunki,
  ksiazki,
  ksiazkiGatunki,
  ksiazkiTagi,
  tagi,
} from "../db/schemat";
import { odczytajCelRoczny } from "./celRoczny";
import type {
  DaneRaportuMiesiac,
  DaneRaportuRok,
  DaneRaportuWspolne,
  FormatKsiazki,
  KsiazkaRaportu,
  OcenaKsiazki,
  StatystykiGatunku,
  StatystykiTagu,
} from "../types/typyRaportow";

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

type RekordKsiazki = {
  id: number;
  tytul: string | null;
  autor: string | null;
  seria: string | null;
  format: string | null;
  ocena: number | null;
  strony: number | null;
  przeczytano: string;
  gatunki: string[];
  tagi: string[];
};

function odczytajRokIMiesiac(data: string): { rok: number; miesiac: number } | null {
  const dopasowanie = /^(\d{4})-(\d{2})-\d{2}/.exec(data);
  if (!dopasowanie) return null;

  const rok = Number(dopasowanie[1]);
  const miesiac = Number(dopasowanie[2]);
  if (miesiac < 1 || miesiac > 12) return null;

  return { rok, miesiac };
}

function mapujFormat(format: string | null): FormatKsiazki | null {
  const formatNiski = format?.toLocaleLowerCase("pl-PL") ?? "";
  if (formatNiski.includes("papier")) return "papier";
  if (formatNiski.includes("e-book") || formatNiski.includes("ebook")) {
    return "ebook";
  }
  if (formatNiski.includes("audiobook")) return "audiobook";
  if (formatNiski.includes("synchrobook")) return "synchrobook";
  return null;
}

function jestOcena(ocena: number | null): ocena is OcenaKsiazki {
  return (
    ocena !== null &&
    Number.isInteger(ocena) &&
    ocena >= 1 &&
    ocena <= 10
  );
}

async function pobierzKsiazki(): Promise<RekordKsiazki[]> {
  await inicjalizujBazeDanych();
  const [wynikiKsiazek, wynikiGatunkow, wynikiTagow] = await Promise.all([
    bazaDanych
      .select({
        id: ksiazki.id,
        tytul: ksiazki.tytul,
        autor: ksiazki.autor,
        seria: ksiazki.seria,
        format: ksiazki.format,
        ocena: ksiazki.ocena,
        strony: ksiazki.strony,
        przeczytano: ksiazki.przeczytano,
      })
      .from(ksiazki),
    bazaDanych
      .select({
        ksiazkaId: ksiazkiGatunki.ksiazkaId,
        nazwa: gatunki.nazwa,
      })
      .from(ksiazkiGatunki)
      .innerJoin(gatunki, eq(ksiazkiGatunki.gatunekId, gatunki.id)),
    bazaDanych
      .select({
        ksiazkaId: ksiazkiTagi.ksiazkaId,
        nazwa: tagi.nazwa,
      })
      .from(ksiazkiTagi)
      .innerJoin(tagi, eq(ksiazkiTagi.tagId, tagi.id)),
  ]);

  const gatunkiKsiazek = new Map<number, Set<string>>();
  for (const relacja of wynikiGatunkow) {
    const lista = gatunkiKsiazek.get(relacja.ksiazkaId) ?? new Set<string>();
    lista.add(relacja.nazwa);
    gatunkiKsiazek.set(relacja.ksiazkaId, lista);
  }

  const tagiKsiazek = new Map<number, Set<string>>();
  for (const relacja of wynikiTagow) {
    const lista = tagiKsiazek.get(relacja.ksiazkaId) ?? new Set<string>();
    lista.add(relacja.nazwa);
    tagiKsiazek.set(relacja.ksiazkaId, lista);
  }

  return wynikiKsiazek.map((ksiazka) => ({
    ...ksiazka,
    gatunki: [...(gatunkiKsiazek.get(ksiazka.id) ?? [])],
    tagi: [...(tagiKsiazek.get(ksiazka.id) ?? [])],
  }));
}

function przygotujRaportWspolny(
  ksiazkiRaportu: RekordKsiazki[],
  ksiazkiRoczne: RekordKsiazki[],
  rok: number,
): DaneRaportuWspolne {
  const formaty: Record<FormatKsiazki, number> = {
    papier: 0,
    ebook: 0,
    audiobook: 0,
    synchrobook: 0,
  };
  const oceny: Record<OcenaKsiazki, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
    10: 0,
  };
  const zliczenieGatunkow = new Map<string, number>();
  const zliczenieTagow = new Map<string, number>();
  let przeczytaneStrony = 0;

  const ksiazki: KsiazkaRaportu[] = ksiazkiRaportu.map((ksiazka, indeks) => {
    przeczytaneStrony += ksiazka.strony ?? 0;

    const format = mapujFormat(ksiazka.format);
    if (format) formaty[format] += 1;
    if (jestOcena(ksiazka.ocena)) oceny[ksiazka.ocena] += 1;

    for (const gatunek of ksiazka.gatunki) {
      zliczenieGatunkow.set(
        gatunek,
        (zliczenieGatunkow.get(gatunek) ?? 0) + 1,
      );
    }
    for (const tag of ksiazka.tagi) {
      zliczenieTagow.set(tag, (zliczenieTagow.get(tag) ?? 0) + 1);
    }

    const data = odczytajRokIMiesiac(ksiazka.przeczytano);
    return {
      lp: indeks + 1,
      tytul: ksiazka.tytul ?? "—",
      autor: ksiazka.autor ?? "—",
      seria: ksiazka.seria || undefined,
      format: ksiazka.format ?? "—",
      ocena: jestOcena(ksiazka.ocena) ? `${ksiazka.ocena}/10 ⭐️` : "—",
      gatunki: ksiazka.gatunki.join(", ") || "—",
      tagi: ksiazka.tagi,
      strony: ksiazka.strony ?? 0,
      miesiac: data?.miesiac,
    };
  });

  const cel = odczytajCelRoczny(rok);
  const przeczytaneKsiazkiRoczne = ksiazkiRoczne.length;

  return {
    przeczytaneKsiazki: ksiazki.length,
    przeczytaneStrony,
    formaty,
    oceny,
    gatunki: [...zliczenieGatunkow.entries()]
      .map(([gatunek, liczba]): StatystykiGatunku => ({ gatunek, liczba }))
      .sort((a, b) => b.liczba - a.liczba || a.gatunek.localeCompare(b.gatunek, "pl")),
    listaTagow: [...zliczenieTagow.entries()]
      .map(([tag, liczba]): StatystykiTagu => ({ tag, liczba }))
      .sort((a, b) => b.liczba - a.liczba || a.tag.localeCompare(b.tag, "pl")),
    ksiazki,
    wyzwanie: {
      rok,
      cel,
      przeczytaneKsiazki: przeczytaneKsiazkiRoczne,
      procent:
        cel === null
          ? 0
          : Math.round((przeczytaneKsiazkiRoczne / cel) * 100),
    },
  };
}

function posortujKsiazki(ksiazkiDoSortowania: RekordKsiazki[]): RekordKsiazki[] {
  return [...ksiazkiDoSortowania].sort(
    (a, b) =>
      a.przeczytano.localeCompare(b.przeczytano) || a.id - b.id,
  );
}

export async function pobierzDaneMiesiac(
  rok: number,
  miesiac: number,
): Promise<DaneRaportuMiesiac> {
  if (!Number.isInteger(rok) || rok < 1 || rok > 9999) {
    throw new Error("Wybrany rok raportu jest nieprawidłowy.");
  }
  if (!Number.isInteger(miesiac) || miesiac < 1 || miesiac > 12) {
    throw new Error("Wybrany miesiąc raportu jest nieprawidłowy.");
  }

  const wszystkieKsiazki = posortujKsiazki(await pobierzKsiazki());
  const ksiazkiRoczne = wszystkieKsiazki.filter(
    (ksiazka) => odczytajRokIMiesiac(ksiazka.przeczytano)?.rok === rok,
  );
  const ksiazkiMiesieczne = ksiazkiRoczne.filter(
    (ksiazka) => odczytajRokIMiesiac(ksiazka.przeczytano)?.miesiac === miesiac,
  );

  return {
    ...przygotujRaportWspolny(ksiazkiMiesieczne, ksiazkiRoczne, rok),
    naglowek: `${NAZWY_MIESIACY[miesiac - 1]} ${rok}`,
    rok,
    miesiac,
  };
}

export async function pobierzDaneRok(rok: number): Promise<DaneRaportuRok> {
  if (!Number.isInteger(rok) || rok < 1 || rok > 9999) {
    throw new Error("Wybrany rok raportu jest nieprawidłowy.");
  }

  const ksiazkiRoczne = posortujKsiazki(await pobierzKsiazki()).filter(
    (ksiazka) => odczytajRokIMiesiac(ksiazka.przeczytano)?.rok === rok,
  );

  return {
    ...przygotujRaportWspolny(ksiazkiRoczne, ksiazkiRoczne, rok),
    naglowek: `Rok ${rok}`,
    rok,
  };
}
