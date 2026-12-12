import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export type PoziomPikantnosciFanfika = "brak" | "fluff" | "spicy";

export const ksiazki = sqliteTable("ksiazki", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tytul: text("tytul"),
  autor: text("autor"),
  strony: integer("strony"),
  przeczytano: text("przeczytano")
    .notNull()
    .$defaultFn(() => new Date().toISOString().slice(0, 10)),
  format: text("format"),
  seria: text("seria"),
  jednotomowka: integer("jednotomowka", { mode: "boolean" })
    .notNull()
    .default(false),
  ocena: integer("ocena"),
  jezyk: text("jezyk"),
  notatki: text("notatki"),
});

export const gatunki = sqliteTable("gatunki", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nazwa: text("nazwa").notNull().unique(),
});

export const ksiazkiGatunki = sqliteTable("ksiazki_gatunki", {
  ksiazkaId: integer("ksiazka_id")
    .notNull()
    .references(() => ksiazki.id, { onDelete: "cascade" }),
  gatunekId: integer("gatunek_id")
    .notNull()
    .references(() => gatunki.id, { onDelete: "cascade" }),
});

export const tagi = sqliteTable("tagi", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nazwa: text("nazwa").notNull().unique(),
});

export const jezyki = sqliteTable("jezyki", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nazwa: text("nazwa").notNull().unique(),
});

export const ksiazkiTagi = sqliteTable("ksiazki_tagi", {
  ksiazkaId: integer("ksiazka_id")
    .notNull()
    .references(() => ksiazki.id, { onDelete: "cascade" }),
  tagId: integer("tag_id")
    .notNull()
    .references(() => tagi.id, { onDelete: "cascade" }),
});

export const fanfiki = sqliteTable("fanfiki", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  tytul: text("tytul").notNull(),
  autor: text("autor").notNull(),
  liczbaSlow: integer("liczba_slow").notNull(),
  ocena: integer("ocena").notNull(),
  fandom: text("fandom").notNull(),
  poziomPikantnosci: text("poziom_pikantnosci")
    .$type<PoziomPikantnosciFanfika>()
    .notNull(),
  miesiac: integer("miesiac").notNull(),
  rok: integer("rok").notNull(),
  link: text("link").notNull(),
  strony: integer("strony").notNull(),
});

export const fanfikiTagi = sqliteTable(
  "fanfiki_tagi",
  {
    fanfikId: integer("fanfik_id")
      .notNull()
      .references(() => fanfiki.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tagi.id, { onDelete: "cascade" }),
  },
  (tabela) => ({
    unikalnePrzypisanie: uniqueIndex("fanfiki_tagi_unikalne").on(
      tabela.fanfikId,
      tabela.tagId,
    ),
  }),
);

export const schematBazyDanych = {
  ksiazki,
  gatunki,
  ksiazkiGatunki,
  tagi,
  jezyki,
  ksiazkiTagi,
  fanfiki,
  fanfikiTagi,
};
