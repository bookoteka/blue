import type { KsiazkaRaportu } from "../types/typyRaportow";

interface WierszKsiazkiProps {
  ksiazka: KsiazkaRaportu;
  pokazMiesiac: boolean;
}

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

export default function WierszKsiazki({
  ksiazka,
  pokazMiesiac,
}: WierszKsiazkiProps) {
  const miesiac =
    ksiazka.miesiac === undefined
      ? "—"
      : NAZWY_MIESIACY[ksiazka.miesiac - 1] ?? "—";

  return (
    <article
      className="break-inside-avoid border-b border-slate-200 py-2 last:border-b-0"
      data-raport-wiersz=""
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
        <h3 className="text-xs font-bold text-slate-900">
          <span className="mr-1.5 font-medium text-slate-400">
            {ksiazka.lp}.
          </span>
          {ksiazka.tytul}
        </h3>
        <p className="text-[10px] text-slate-600">
          <span className="font-semibold text-slate-700">Autor:</span>{" "}
          {ksiazka.autor}
        </p>
      </header>

      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px]">
        <InformacjaKsiazki etykieta="Seria" wartosc={ksiazka.seria ?? "—"} />
        <InformacjaKsiazki etykieta="Format" wartosc={ksiazka.format} />
        <InformacjaKsiazki etykieta="Ocena" wartosc={ksiazka.ocena} />
        <InformacjaKsiazki
          etykieta="Strony"
          wartosc={String(ksiazka.strony)}
        />
        {pokazMiesiac && (
          <InformacjaKsiazki etykieta="Miesiąc" wartosc={miesiac} />
        )}
      </div>

      <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px]">
        <span className="font-semibold text-slate-700">Gatunki:</span>
        <span className="text-slate-600">
          {ksiazka.gatunki}
        </span>
        <span className="ml-1 font-semibold text-slate-700">Tagi:</span>
        {ksiazka.tagi.length > 0 ? (
          <ul className="flex flex-wrap gap-1">
            {ksiazka.tagi.map((tag) => (
              <li
                className="rounded-full border border-primary-200 bg-primary-50 px-2 py-0.5 text-[9px] font-medium leading-tight text-primary-800"
                key={tag}
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : (
          <span className="text-slate-400">—</span>
        )}
      </div>
    </article>
  );
}

function InformacjaKsiazki({
  etykieta,
  wartosc,
}: {
  etykieta: string;
  wartosc: string;
}) {
  return (
    <span>
      <span className="font-semibold text-slate-700">{etykieta}:</span>{" "}
      <span className="text-slate-600">{wartosc}</span>
    </span>
  );
}
