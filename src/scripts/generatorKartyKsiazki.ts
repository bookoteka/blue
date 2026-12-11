import { createElement } from "react";
import { BaseDirectory, writeFile } from "@tauri-apps/plugin-fs";

import KartaKsiazki from "../pdf/KartaKsiazki";
import { wygenerujPdf } from "./generatorRaportow";
import type { ksiazki } from "../db/schemat";

type Ksiazka = typeof ksiazki.$inferSelect;

function utworzNazwePliku(ksiazka: Ksiazka): string {
  const tytul = (ksiazka.tytul ?? "bez tytułu")
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
    .replace(/\s+/g, " ")
    .slice(0, 100);

  return `Karta książki - ${tytul || "bez tytułu"}.pdf`;
}

export async function wygenerujKarteKsiazki(
  ksiazka: Ksiazka,
  gatunki: string[],
  tagi: string[],
): Promise<string> {
  const nazwaPliku = utworzNazwePliku(ksiazka);
  const pdf = await wygenerujPdf(
    createElement(KartaKsiazki, { ksiazka, gatunki, tagi }),
  );

  await writeFile(nazwaPliku, pdf, {
    baseDir: BaseDirectory.Download,
  });

  return nazwaPliku;
}
