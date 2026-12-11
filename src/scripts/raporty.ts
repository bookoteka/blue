import { BaseDirectory, copyFile, exists, mkdir, readDir, readFile, remove, writeFile } from "@tauri-apps/plugin-fs";

export interface RaportPlik {
  nazwa: string;
}

const folderRaportow = "raporty";

function sprawdzNazweRaportu(nazwaPliku: string): void {
  if (
    !nazwaPliku.endsWith(".pdf") ||
    nazwaPliku === ".pdf" ||
    /[\\/]/.test(nazwaPliku)
  ) {
    throw new Error("Nazwa pliku raportu jest nieprawidłowa.");
  }
}

async function przygotujFolderRaportow(): Promise<void> {
  const istnieje = await exists(folderRaportow, {
    baseDir: BaseDirectory.AppData,
  });
  if (!istnieje) {
    await mkdir(folderRaportow, {
      baseDir: BaseDirectory.AppData,
      recursive: true,
    });
  }
}

export async function pobierzListeRaportow(): Promise<RaportPlik[]> {
  await przygotujFolderRaportow();
  const wpisy = await readDir(folderRaportow, {
    baseDir: BaseDirectory.AppData,
  });

  return wpisy
    .filter((wpis) => wpis.isFile && wpis.name.endsWith(".pdf"))
    .map((wpis) => ({ nazwa: wpis.name }))
    .sort((a, b) => b.nazwa.localeCompare(a.nazwa, "pl"));
}

export async function pobierzRaport(nazwaPliku: string): Promise<Uint8Array> {
  sprawdzNazweRaportu(nazwaPliku);
  await przygotujFolderRaportow();
  return readFile(`${folderRaportow}/${nazwaPliku}`, {
    baseDir: BaseDirectory.AppData,
  });
}

export async function usunRaport(nazwaPliku: string): Promise<void> {
  sprawdzNazweRaportu(nazwaPliku);
  await przygotujFolderRaportow();
  await remove(`${folderRaportow}/${nazwaPliku}`, {
    baseDir: BaseDirectory.AppData,
  });
}

export async function pobierzRaportDoPobrane(
  nazwaPliku: string,
): Promise<void> {
  sprawdzNazweRaportu(nazwaPliku);
  await przygotujFolderRaportow();
  await copyFile(
    `${folderRaportow}/${nazwaPliku}`,
    nazwaPliku,
    {
      fromPathBaseDir: BaseDirectory.AppData,
      toPathBaseDir: BaseDirectory.Download,
    },
  );
}

export async function zapiszRaportPdf(
  nazwaPliku: string,
  zawartosc: Uint8Array,
): Promise<void> {
  sprawdzNazweRaportu(nazwaPliku);
  await przygotujFolderRaportow();
  await writeFile(`${folderRaportow}/${nazwaPliku}`, zawartosc, {
    baseDir: BaseDirectory.AppData,
  });
}
