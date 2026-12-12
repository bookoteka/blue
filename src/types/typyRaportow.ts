export type FormatKsiazki = "papier" | "ebook" | "audiobook" | "synchrobook";
export type OcenaKsiazki = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface StatystykiGatunku {
  gatunek: string;
  liczba: number;
}

export interface StatystykiTagu {
  tag: string;
  liczba: number;
}

export interface KsiazkaRaportu {
  lp: number;
  tytul: string;
  autor: string;
  seria?: string;
  format: string;
  ocena: string;
  gatunki: string;
  tagi: string[];
  strony: number;
  miesiac?: number;
}

export interface PostepWyzwaniaRocznego {
  rok: number;
  cel: number | null;
  przeczytaneKsiazki: number;
  procent: number;
}

export interface DaneRaportuWspolne {
  przeczytaneKsiazki: number;
  przeczytaneStrony: number;
  formaty: Record<FormatKsiazki, number>;
  oceny: Record<OcenaKsiazki, number>;
  gatunki: StatystykiGatunku[];
  listaTagow: StatystykiTagu[];
  ksiazki: KsiazkaRaportu[];
  wyzwanie: PostepWyzwaniaRocznego;
}

export interface DaneRaportuMiesiac extends DaneRaportuWspolne {
  naglowek: string;
  rok: number;
  miesiac: number;
}

export interface DaneRaportuRok extends DaneRaportuWspolne {
  naglowek: string;
  rok: number;
}
