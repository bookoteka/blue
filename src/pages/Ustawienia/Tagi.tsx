// Strona zarządzania tagami - rout: /ustawienia/tagi

import { asc, eq } from "drizzle-orm";

import { bazaDanych, inicjalizujBazeDanych } from "../../db/polaczenie";
import { fanfikiTagi, ksiazkiTagi, tagi } from "../../db/schemat";
import ZarzadzanieSlownikiem, {
  type ElementSlownika,
} from "./ZarzadzanieSlownikiem";

async function zaladujTagi(): Promise<ElementSlownika[]> {
  await inicjalizujBazeDanych();
  return bazaDanych
    .select({ id: tagi.id, nazwa: tagi.nazwa })
    .from(tagi)
    .orderBy(asc(tagi.nazwa));
}

async function dodajTag(nazwa: string): Promise<void> {
  await bazaDanych.insert(tagi).values({ nazwa });
}

async function usunTag({ id }: ElementSlownika): Promise<void> {
  const [przypisaniaKsiazek, przypisaniaFanfikow] = await Promise.all([
    bazaDanych
      .select({ ksiazkaId: ksiazkiTagi.ksiazkaId })
      .from(ksiazkiTagi)
      .where(eq(ksiazkiTagi.tagId, id)),
    bazaDanych
      .select({ fanfikId: fanfikiTagi.fanfikId })
      .from(fanfikiTagi)
      .where(eq(fanfikiTagi.tagId, id)),
  ]);

  if (przypisaniaKsiazek.length > 0 || przypisaniaFanfikow.length > 0) {
    throw new Error("Nie można usunąć tagu przypisanego do książek lub fanfików.");
  }

  await bazaDanych.delete(tagi).where(eq(tagi.id, id));
}

export default function Tagi() {
  return (
    <ZarzadzanieSlownikiem
      bladDodawania="Nie udało się dodać tagu. Sprawdź, czy nazwa jest unikalna."
      bladLadowania="Nie udało się załadować tagów. Spróbuj ponownie."
      bladUsuwania="Nie udało się usunąć tagu. Spróbuj ponownie."
      etykietaPola="Nazwa tagu"
      komunikatDodania="Tag został dodany."
      komunikatDuplikatu="Taki tag już istnieje."
      komunikatUsuniecia="Tag został usunięty."
      nazwaElementu="tagu"
      dodajElement={dodajTag}
      usunElement={usunTag}
      wczytajElementy={zaladujTagi}
      tekstBrakuElementow="Brak tagów."
      tekstLadowania="Ładowanie tagów..."
      tytul="Tagi"
    />
  );
}
