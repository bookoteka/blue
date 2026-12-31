import type { DaneRaportuMiesiac } from "../types/typyRaportow";
import PasekWyzwania from "./PasekWyzwania";
import SekcjaGatunkow from "./SekcjaGatunkow";
import SekcjaFanfikow from "./SekcjaFanfikow";
import SekcjaKsiazek from "./SekcjaKsiazek";
import SekcjaTagow from "./SekcjaTagow";

interface SzablonRaportMiesiacProps {
  dane: DaneRaportuMiesiac;
}

export default function SzablonRaportMiesiac({
  dane,
}: SzablonRaportMiesiacProps) {
  return (
    <div
      className="bg-white p-6 font-sans text-slate-800"
      style={{ width: "794px" }}
    >
      <header className="mb-5 flex items-end justify-between border-b-2 border-slate-900 pb-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {dane.naglowek} – podsumowanie
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Raport aktywności czytelniczej
          </p>
        </div>
        <div className="text-right text-xs text-slate-400">BookotekaBlue</div>
      </header>

      <PasekWyzwania wyzwanie={dane.wyzwanie} />

      <section className="mb-5 grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Przeczytane pozycje
          </span>
          <span className="text-3xl font-extrabold text-primary-600">
            {dane.przeczytanePozycje}
          </span>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Przeczytane strony
          </span>
          <span className="text-3xl font-extrabold text-primary-600">
            {dane.przeczytaneStrony}
          </span>
        </div>
      </section>

      <section className="mb-5 grid grid-cols-2 gap-4">
        <SekcjaTagow tagi={dane.listaTagow} />
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="mb-2 border-b border-slate-200 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
            Oceny
          </h2>
          <div className="space-y-1.5 text-xs">
            {([10, 9, 8, 7, 6, 5, 4, 3, 2, 1] as const).map((ocena) => (
              <WierszStatystyki
                key={ocena}
                nazwa={`${ocena}/10 ⭐️`}
                liczba={dane.oceny[ocena]}
              />
            ))}
          </div>
        </div>
        <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="mb-2 border-b border-slate-200 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
            Formaty
          </h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-xs">
            <WierszStatystyki nazwa="Papierowa" liczba={dane.formaty.papier} />
            <WierszStatystyki nazwa="E-book" liczba={dane.formaty.ebook} />
            <WierszStatystyki
              nazwa="Audiobook"
              liczba={dane.formaty.audiobook}
            />
            <WierszStatystyki
              nazwa="Synchrobook"
              liczba={dane.formaty.synchrobook}
            />
          </div>
        </div>
      </section>

      <SekcjaGatunkow gatunki={dane.gatunki} />
      <SekcjaKsiazek
        ksiazki={dane.ksiazki}
        pokazMiesiac={false}
        pustyKomunikat="Brak przeczytanych książek w tym miesiącu."
      />
      {dane.pokazywacFanfiki && (
        <SekcjaFanfikow fanfiki={dane.fanfiki} pokazMiesiac={false} />
      )}
    </div>
  );
}

function WierszStatystyki({
  nazwa,
  liczba,
}: {
  nazwa: string;
  liczba: number;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-700">{nazwa}</span>
      <span className="font-bold text-slate-900">{liczba}</span>
    </div>
  );
}

