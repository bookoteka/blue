import type { KsiazkaRaportu } from "../types/typyRaportow";
import WierszKsiazki from "./WierszKsiazki";

interface SekcjaKsiazekProps {
  ksiazki: KsiazkaRaportu[];
  pokazMiesiac: boolean;
  pustyKomunikat: string;
}

export default function SekcjaKsiazek({
  ksiazki,
  pokazMiesiac,
  pustyKomunikat,
}: SekcjaKsiazekProps) {
  return (
    <section className="mb-5">
      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-900">
        Lista przeczytanych książek ({ksiazki.length})
      </h2>
      <div className="rounded-xl border border-slate-200 bg-white px-4">
        {ksiazki.length > 0 ? (
          ksiazki.map((ksiazka) => (
            <WierszKsiazki
              key={ksiazka.lp}
              ksiazka={ksiazka}
              pokazMiesiac={pokazMiesiac}
            />
          ))
        ) : (
          <p className="py-4 text-center text-xs text-slate-400">
            {pustyKomunikat}
          </p>
        )}
      </div>
    </section>
  );
}
