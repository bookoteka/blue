import type { StatystykiTagu } from "../types/typyRaportow";

interface SekcjaTagowProps {
  tagi: StatystykiTagu[];
}

export default function SekcjaTagow({ tagi }: SekcjaTagowProps) {
  return (
    <section className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <h2 className="mb-2 border-b border-slate-200 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
        Tagi
      </h2>
      {tagi.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-xs">
          {tagi.map(({ tag, liczba }) => (
            <li
              className="flex items-center justify-between gap-3"
              key={tag}
            >
              <span className="truncate text-slate-700">{tag}</span>
              <span className="shrink-0 font-bold text-slate-900">{liczba}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-slate-400">Brak przypisanych tagów.</p>
      )}
    </section>
  );
}
