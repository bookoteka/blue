import Database from "@tauri-apps/plugin-sql";

const domyslneGatunki = [
  "Science-fiction",
  "Fantastyka",
  "Przygodowa",
  "Komedia",
  "Kryminał",
  "Romans",
  "Obyczaj",
  "Fanfik",
  "Inne",
];

const domyslneJezyki = ["Polski", "Angielski"];

export async function przeprowadzMigracje(baza: Database): Promise<void> {
  await baza.execute("PRAGMA foreign_keys = ON");

  await baza.execute(`
    CREATE TABLE IF NOT EXISTS ksiazki (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tytul TEXT,
      autor TEXT,
      strony INTEGER,
      przeczytano TEXT NOT NULL DEFAULT (date('now')),
      format TEXT,
      seria TEXT,
      jednotomowka INTEGER NOT NULL DEFAULT 0,
      ocena INTEGER,
      jezyk TEXT,
      notatki TEXT
    )
  `);

  await baza.execute(`
    CREATE TABLE IF NOT EXISTS gatunki (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nazwa TEXT NOT NULL UNIQUE
    )
  `);

  await baza.execute(`
    CREATE TABLE IF NOT EXISTS ksiazki_gatunki (
      ksiazka_id INTEGER NOT NULL,
      gatunek_id INTEGER NOT NULL,
      FOREIGN KEY (ksiazka_id)
        REFERENCES ksiazki(id) ON DELETE CASCADE,
      FOREIGN KEY (gatunek_id)
        REFERENCES gatunki(id) ON DELETE CASCADE
    )
  `);

  await baza.execute(`
    CREATE TABLE IF NOT EXISTS tagi (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nazwa TEXT NOT NULL UNIQUE
    )
  `);

  await baza.execute(`
    CREATE TABLE IF NOT EXISTS jezyki (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nazwa TEXT NOT NULL UNIQUE
    )
  `);

  await baza.execute(`
    CREATE TABLE IF NOT EXISTS ksiazki_tagi (
      ksiazka_id INTEGER NOT NULL,
      tag_id INTEGER NOT NULL,
      FOREIGN KEY (ksiazka_id)
        REFERENCES ksiazki(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id)
        REFERENCES tagi(id) ON DELETE CASCADE
    )
  `);

  await baza.execute(`
    CREATE TABLE IF NOT EXISTS fanfiki (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tytul TEXT NOT NULL,
      autor TEXT NOT NULL,
      liczba_slow INTEGER NOT NULL CHECK (liczba_slow > 0),
      ocena INTEGER NOT NULL CHECK (ocena BETWEEN 1 AND 10),
      fandom TEXT NOT NULL,
      poziom_pikantnosci TEXT NOT NULL
        CHECK (poziom_pikantnosci IN ('brak', 'fluff', 'spicy')),
      miesiac INTEGER NOT NULL CHECK (miesiac BETWEEN 1 AND 12),
      rok INTEGER NOT NULL CHECK (rok BETWEEN 1 AND 9999),
      link TEXT NOT NULL,
      strony INTEGER NOT NULL CHECK (strony >= 0)
    )
  `);

  const kolumnyFanfikow = await baza.select<{ name: string }[]>(
    "PRAGMA table_info(fanfiki)",
  );
  const teraz = new Date();
  const biezacyMiesiac = teraz.getMonth() + 1;
  const biezacyRok = teraz.getFullYear();

  if (!kolumnyFanfikow.some(({ name }) => name === "miesiac")) {
    await baza.execute(
      `ALTER TABLE fanfiki ADD COLUMN miesiac INTEGER NOT NULL DEFAULT ${biezacyMiesiac} CHECK (miesiac BETWEEN 1 AND 12)`,
    );
  }
  if (!kolumnyFanfikow.some(({ name }) => name === "rok")) {
    await baza.execute(
      `ALTER TABLE fanfiki ADD COLUMN rok INTEGER NOT NULL DEFAULT ${biezacyRok} CHECK (rok BETWEEN 1 AND 9999)`,
    );
  }

  await baza.execute(`
    CREATE TABLE IF NOT EXISTS fanfiki_tagi (
      fanfik_id INTEGER NOT NULL,
      tag_id INTEGER NOT NULL,
      FOREIGN KEY (fanfik_id)
        REFERENCES fanfiki(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id)
        REFERENCES tagi(id) ON DELETE CASCADE,
      UNIQUE (fanfik_id, tag_id)
    )
  `);

  const wynik = await baza.select<{ liczba: number }[]>(
    "SELECT COUNT(*) AS liczba FROM gatunki",
  );

  if (wynik[0]?.liczba === 0) {
    for (const nazwa of domyslneGatunki) {
      await baza.execute("INSERT INTO gatunki (nazwa) VALUES (?)", [nazwa]);
    }
  }

  for (const nazwa of domyslneJezyki) {
    await baza.execute("INSERT OR IGNORE INTO jezyki (nazwa) VALUES (?)", [nazwa]);
  }

  const zapisaneJezyki = await baza.select<{ jezyk: string | null }[]>(
    "SELECT DISTINCT jezyk FROM ksiazki WHERE jezyk IS NOT NULL AND TRIM(jezyk) <> ''",
  );

  for (const { jezyk } of zapisaneJezyki) {
    if (jezyk) {
      await baza.execute("INSERT OR IGNORE INTO jezyki (nazwa) VALUES (?)", [
        jezyk,
      ]);
    }
  }
}
