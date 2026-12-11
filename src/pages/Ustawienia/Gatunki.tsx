// Strona zarządzania gatunkami - rout: /ustawienia/gatunki

import { asc, eq } from "drizzle-orm";

import { bazaDanych, inicjalizujBazeDanych } from "../../db/polaczenie";
import { gatunki, ksiazkiGatunki } from "../../db/schemat";
import ZarzadzanieSlownikiem, {
  type ElementSlownika,
} from "./ZarzadzanieSlownikiem";

async function zaladujGatunki(): Promise<ElementSlownika[]> {
  await inicjalizujBazeDanych();
  return bazaDanych
    .select({ id: gatunki.id, nazwa: gatunki.nazwa })
    .from(gatunki)
    .orderBy(asc(gatunki.nazwa));
}

async function dodajGatunek(nazwa: string): Promise<void> {
  await bazaDanych.insert(gatunki).values({ nazwa });
}

async function usunGatunek({ id }: ElementSlownika): Promise<void> {
  const przypisania = await bazaDanych
    .select({ ksiazkaId: ksiazkiGatunki.ksiazkaId })
    .from(ksiazkiGatunki)
    .where(eq(ksiazkiGatunki.gatunekId, id));

  if (przypisania.length > 0) {
    throw new Error("Nie można usunąć gatunku przypisanego do książek.");
  }

  await bazaDanych.delete(gatunki).where(eq(gatunki.id, id));
}

export default function Gatunki() {
  return (
    <ZarzadzanieSlownikiem
      bladDodawania="Nie udało się dodać gatunku. Sprawdź, czy nazwa jest unikalna."
      bladLadowania="Nie udało się załadować gatunków. Spróbuj ponownie."
      bladUsuwania="Nie udało się usunąć gatunku. Spróbuj ponownie."
      etykietaPola="Nazwa gatunku"
      komunikatDodania="Gatunek został dodany."
      komunikatDuplikatu="Taki gatunek już istnieje."
      komunikatUsuniecia="Gatunek został usunięty."
      nazwaElementu="gatunku"
      dodajElement={dodajGatunek}
      usunElement={usunGatunek}
      wczytajElementy={zaladujGatunki}
      tekstBrakuElementow="Brak gatunków."
      tekstLadowania="Ładowanie gatunków..."
      tytul="Gatunki"
    />
  );
}
