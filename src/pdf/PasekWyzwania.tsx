import type { PostepWyzwaniaRocznego } from "../types/typyRaportow";

interface PasekWyzwaniaProps {
  wyzwanie: PostepWyzwaniaRocznego;
}

export default function PasekWyzwania({ wyzwanie }: PasekWyzwaniaProps) {
  const wypelnieniePaska = Math.min(wyzwanie.procent, 100);

  return (
    <section className="mb-5 rounded-xl border border-primary-200 bg-primary-50 p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-primary-900">
          Wyzwanie czytelnicze {wyzwanie.rok}
        </h2>
        <span className="text-xs font-semibold text-primary-800">
          {wyzwanie.cel === null
            ? "Brak ustawionego celu"
            : `${wyzwanie.przeczytaneKsiazki} z ${wyzwanie.cel} książek · ${wyzwanie.procent}%`}
        </span>
      </div>
      <div
        aria-label={`Postęp wyzwania: ${wyzwanie.procent}%`}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={wypelnieniePaska}
        className="h-3 overflow-hidden rounded-full bg-white"
        role="progressbar"
      >
        <div
          className="h-full rounded-full bg-primary-600"
          style={{ width: `${wypelnieniePaska}%` }}
        />
      </div>
    </section>
  );
}
