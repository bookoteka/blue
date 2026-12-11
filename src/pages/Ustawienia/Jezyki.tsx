// Strona zarządzania językami - rout: /ustawienia/jezyki

import { asc, eq } from "drizzle-orm";

import { bazaDanych, inicjalizujBazeDanych } from "../../db/polaczenie";
import { jezyki, ksiazki } from "../../db/schemat";
import ZarzadzanieSlownikiem, {
  type ElementSlownika,
} from "./ZarzadzanieSlownikiem";

async function zaladujJezyki(): Promise<ElementSlownika[]> {
  await inicjalizujBazeDanych();
  return bazaDanych
    .select({ id: jezyki.id, nazwa: jezyki.nazwa })
    .from(jezyki)
    .orderBy(asc(jezyki.nazwa));
}

async function dodajJezyk(nazwa: string): Promise<void> {
  await bazaDanych.insert(jezyki).values({ nazwa });
}

async function usunJezyk(jezyk: ElementSlownika): Promise<void> {
  const przypisania = await bazaDanych
    .select({ id: ksiazki.id })
    .from(ksiazki)
    .where(eq(ksiazki.jezyk, jezyk.nazwa));

  if (przypisania.length > 0) {
    throw new Error("Nie można usunąć języka przypisanego do książek.");
  }

  await bazaDanych.delete(jezyki).where(eq(jezyki.id, jezyk.id));
}

export default function Jezyki() {
  return (
    <ZarzadzanieSlownikiem
      bladDodawania="Nie udało się dodać języka. Sprawdź, czy nazwa jest unikalna."
      bladLadowania="Nie udało się załadować języków. Spróbuj ponownie."
      bladUsuwania="Nie udało się usunąć języka. Spróbuj ponownie."
      etykietaPola="Nazwa języka"
      komunikatDodania="Język został dodany."
      komunikatDuplikatu="Taki język już istnieje."
      komunikatUsuniecia="Język został usunięty."
      nazwaElementu="języka"
      dodajElement={dodajJezyk}
      usunElement={usunJezyk}
      wczytajElementy={zaladujJezyki}
      tekstBrakuElementow="Brak języków."
      tekstLadowania="Ładowanie języków..."
      tytul="Języki"
    />
  );
}
