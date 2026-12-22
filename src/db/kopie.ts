import { downloadDir, join } from "@tauri-apps/api/path";
import { BaseDirectory, copyFile, remove } from "@tauri-apps/plugin-fs";
import { open, save } from "@tauri-apps/plugin-dialog";
import Database from "@tauri-apps/plugin-sql";

import { przeprowadzMigracje } from "./migracje";
import { inicjalizujBazeDanych, zamknijBazeDanych } from "./polaczenie";

const nazwaBazyDanych = "blue.db";
const nazwaBazyImportowanej = "blue-import.db";
const wymaganeTabele = ["ksiazki", "gatunki"];

export async function wyeksportujBazeDanych(): Promise<boolean> {
  await inicjalizujBazeDanych();

  const sciezkaDocelowa = await save({
    defaultPath: await join(await downloadDir(), nazwaBazyDanych),
    filters: [{ name: "Baza danych SQLite", extensions: ["db"] }],
  });

  if (!sciezkaDocelowa) {
    return false;
  }

  await zamknijBazeDanych();
  try {
    await copyFile(nazwaBazyDanych, sciezkaDocelowa, {
      fromPathBaseDir: BaseDirectory.AppData,
    });
  } finally {
    await inicjalizujBazeDanych();
  }

  return true;
}

export async function zaimportujBazeDanych(): Promise<boolean> {
  const sciezkaZrodlowa = await open({
    multiple: false,
    directory: false,
    filters: [{ name: "Baza danych SQLite", extensions: ["db"] }],
  });

  if (!sciezkaZrodlowa) {
    return false;
  }

  await copyFile(sciezkaZrodlowa, nazwaBazyImportowanej, {
    toPathBaseDir: BaseDirectory.AppData,
  });

  try {
    await zweryfikujBazeImportowana();
    await zamknijBazeDanych();

    await copyFile(nazwaBazyImportowanej, nazwaBazyDanych, {
      fromPathBaseDir: BaseDirectory.AppData,
      toPathBaseDir: BaseDirectory.AppData,
    });

    await inicjalizujBazeDanych();
  } finally {
    await remove(nazwaBazyImportowanej, {
      baseDir: BaseDirectory.AppData,
    });
  }

  return true;
}

async function zweryfikujBazeImportowana(): Promise<void> {
  const bazaImportowana = await Database.load(
    `sqlite:${nazwaBazyImportowanej}`,
    { autoCreate: false },
  );

  try {
    const tabele = await bazaImportowana.select<{ name: string }[]>(
      "SELECT name FROM sqlite_master WHERE type = 'table'",
    );
    const nazwyTabel = new Set(tabele.map(({ name }) => name));
    const brakujaceTabele = wymaganeTabele.filter(
      (nazwa) => !nazwyTabel.has(nazwa),
    );

    if (brakujaceTabele.length > 0) {
      throw new Error(
        `Wybrany plik nie zawiera wymaganych tabel: ${brakujaceTabele.join(", ")}.`,
      );
    }

    await przeprowadzMigracje(bazaImportowana);
    const wynikSprawdzenia = await bazaImportowana.select<
      { quick_check: string }[]
    >("PRAGMA quick_check");
    if (wynikSprawdzenia[0]?.quick_check !== "ok") {
      throw new Error("Wybrana baza danych SQLite jest uszkodzona.");
    }
  } finally {
    const zamknieto = await bazaImportowana.close(bazaImportowana.path);
    if (!zamknieto) {
      throw new Error("Nie udało się zamknąć weryfikowanej bazy danych.");
    }
  }
}
