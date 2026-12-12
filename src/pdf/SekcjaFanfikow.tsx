import type { FanfikRaportu } from "../types/typyRaportow";
import { NAZWY_MIESIECY, POZIOMY_PIKANTNOSCI } from "../scripts/ao3";

interface SekcjaFanfikowProps {
  fanfiki: FanfikRaportu[];
  pokazMiesiac: boolean;
}

export default function SekcjaFanfikow({
  fanfiki,
  pokazMiesiac,
}: SekcjaFanfikowProps) {
  return (
    <section className="mb-5">
      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#990000]">
        Lista przeczytanych fanfików ({fanfiki.length})
      </h2>
      {fanfiki.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-red-200 bg-white px-4">
          <table className="w-full border-collapse text-left text-[10px]">
            <thead>
              <tr className="border-b border-red-200 text-[#990000]">
                <th className="py-2 pr-3 font-semibold">Tytuł</th>
                <th className="py-2 pr-3 font-semibold">Autor</th>
                <th className="py-2 pr-3 text-right font-semibold">Słowa</th>
                {pokazMiesiac && (
                  <th className="py-2 pr-3 font-semibold">Miesiąc</th>
                )}
                <th className="py-2 pr-3 font-semibold">Fandom</th>
                <th className="py-2 pr-3 font-semibold">Pikantność</th>
                <th className="py-2 font-semibold">Tagi</th>
              </tr>
            </thead>
            <tbody>
              {fanfiki.map((fanfik) => (
                <tr
                  className="break-inside-avoid border-b border-red-50 last:border-b-0"
                  data-raport-wiersz=""
                  key={fanfik.lp}
                >
                  <td className="py-2 pr-3 font-semibold text-slate-900">
                    {fanfik.tytul}
                  </td>
                  <td className="py-2 pr-3 text-slate-600">{fanfik.autor}</td>
                  <td className="py-2 pr-3 text-right text-slate-600">
                    {fanfik.liczbaSlow.toLocaleString("pl-PL")}
                  </td>
                  {pokazMiesiac && (
                    <td className="py-2 pr-3 text-slate-600">
                      {NAZWY_MIESIECY[fanfik.miesiac - 1]}
                    </td>
                  )}
                  <td className="py-2 pr-3 text-slate-600">{fanfik.fandom}</td>
                  <td className="py-2 pr-3 text-slate-600">
                    {POZIOMY_PIKANTNOSCI.find(
                      ({ wartosc }) =>
                        wartosc === fanfik.poziomPikantnosci,
                    )?.etykieta ?? fanfik.poziomPikantnosci}
                  </td>
                  <td className="py-2 text-slate-600">
                    {fanfik.tagi.join(", ") || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-xl border border-red-200 bg-white py-4 text-center text-xs text-slate-400">
          Brak fanfików.
        </p>
      )}
    </section>
  );
}
