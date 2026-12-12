import type { ksiazki } from "../db/schemat";

type Ksiazka = typeof ksiazki.$inferSelect;

interface KartaKsiazkiProps {
  ksiazka: Ksiazka;
  gatunki: string[];
  tagi: string[];
}

const klasyPola = "rounded-lg border border-slate-200 bg-slate-50 p-4";

function wyswietlWartosc(wartosc: string | number | null): string {
  return wartosc === null || wartosc === "" ? "Brak danych" : String(wartosc);
}

function pobierzDate(data: string | null): Date | null {
  if (!data) return null;

  const dataObiektu = new Date(`${data}T00:00:00`);
  return Number.isNaN(dataObiektu.getTime()) ? null : dataObiektu;
}

function wyswietlMiesiac(data: string | null): string {
  const dataObiektu = pobierzDate(data);
  if (!dataObiektu) return "Brak danych";

  const miesiac = dataObiektu.toLocaleDateString("pl-PL", { month: "long" });
  return miesiac.charAt(0).toUpperCase() + miesiac.slice(1);
}

function wyswietlRok(data: string | null): string {
  const dataObiektu = pobierzDate(data);
  return dataObiektu ? String(dataObiektu.getFullYear()) : "Brak danych";
}

export default function KartaKsiazki({
  ksiazka,
  gatunki,
  tagi,
}: KartaKsiazkiProps) {
  return (
    <main className="bg-white px-4 py-8" style={{ width: "794px" }}>
      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200/80 bg-white p-6">
        <header className="mb-6 flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <h1 className="text-2xl font-bold text-primary-900">
            Karta książki
          </h1>
          <p className="whitespace-nowrap text-2xl font-bold text-primary-900">
            bookoteka <span className="text-blue-800">blue</span>
          </p>
        </header>

        <section className="mb-6">
          <div className="flex flex-nowrap items-baseline justify-between gap-6">
            <h2 className="min-w-0 flex-1 text-3xl font-bold text-primary-900">
              {wyswietlWartosc(ksiazka.tytul)}
            </h2>
            <p className="shrink-0 whitespace-nowrap text-lg font-medium text-slate-600">
              Autor:{" "}
              <span className="font-semibold text-slate-900">
                {wyswietlWartosc(ksiazka.autor)}
              </span>
            </p>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-4">
          <Pole label="Liczba stron" wartosc={ksiazka.strony} />
          <Pole
            label="Miesiąc przeczytania"
            wartosc={wyswietlMiesiac(ksiazka.przeczytano)}
          />
          <Pole
            label="Rok przeczytania"
            wartosc={wyswietlRok(ksiazka.przeczytano)}
          />
          <Pole label="Format" wartosc={ksiazka.format} />
          <Pole
            label="Seria"
            wartosc={
              ksiazka.jednotomowka ? "───────────────────" : ksiazka.seria
            }
          />
          <Pole
            label="Ocena"
            wartosc={ksiazka.ocena === null ? null : `${ksiazka.ocena}/10 ⭐`}
          />
          <Pole label="Język" wartosc={ksiazka.jezyk} />
        </section>

        <SekcjaPigułek
          tytul="Gatunki"
          elementy={gatunki}
          klasaPigułki="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-sm font-medium text-primary-900"
          pustyKomunikat="Brak przypisanych gatunków"
        />
        <SekcjaPigułek
          tytul="Tagi"
          elementy={tagi}
          klasaPigułki="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-900"
          pustyKomunikat="Brak przypisanych tagów"
        />

        <section className="mt-6" data-raport-notatki="">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
            Notatki
          </h2>
          <div
            className={`${klasyPola} min-h-24 whitespace-pre-wrap text-slate-800`}
            data-raport-tresc-notatek=""
          >
            {wyswietlWartosc(ksiazka.notatki)}
          </div>
        </section>
      </div>
    </main>
  );
}

function Pole({
  label,
  wartosc,
}: {
  label: string;
  wartosc: string | number | null;
}) {
  return (
    <div className={klasyPola}>
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </span>
      <span className="font-medium text-slate-800">
        {wyswietlWartosc(wartosc)}
      </span>
    </div>
  );
}

function SekcjaPigułek({
  tytul,
  elementy,
  klasaPigułki,
  pustyKomunikat,
}: {
  tytul: string;
  elementy: string[];
  klasaPigułki: string;
  pustyKomunikat: string;
}) {
  return (
    <section className="mt-6">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
        {tytul}
      </h2>
      <div className="flex flex-wrap gap-2">
        {elementy.length > 0 ? (
          elementy.map((element) => (
            <span className={klasaPigułki} key={element}>
              {element}
            </span>
          ))
        ) : (
          <span className="text-sm italic text-slate-500">
            {pustyKomunikat}
          </span>
        )}
      </div>
    </section>
  );
}
