import type { StatystykiGatunku } from "../types/typyRaportow";

interface SekcjaGatunkowProps {
  gatunki: StatystykiGatunku[];
}

export default function SekcjaGatunkow({ gatunki }: SekcjaGatunkowProps) {
  const maksimum = Math.max(...gatunki.map(({ liczba }) => liczba), 1);

  return (
    <section className="mb-5">
      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-900">
        Popularność gatunków
      </h2>
      <div className="rounded-xl border border-slate-200 bg-white px-4">
        {gatunki.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {gatunki.map(({ gatunek, liczba }) => (
              <li className="py-2.5" key={gatunek}>
                <div className="mb-1 flex items-center justify-between gap-4 text-xs">
                  <span className="font-medium text-slate-700">{gatunek}</span>
                  <span className="shrink-0 font-bold text-primary-700">
                    {liczba} {liczba === 1 ? "książka" : "książek"}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-primary-50">
                  <div
                    className="h-full rounded-full bg-primary-500"
                    style={{ width: `${(liczba / maksimum) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-3 text-center text-xs text-slate-400">Brak danych</p>
        )}
      </div>
    </section>
  );
}
