import { useEffect, useState } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { wersja } from "../DATA";

const adresApi = "https://bookoteka.github.io/api/index.json";

export default function ToastWersji() {
  const [wersjaApi, ustawWersjeApi] = useState<string | null>(null);

  useEffect(() => {
    const kontroler = new AbortController();
    const timeoutID = setTimeout(() => kontroler.abort(), 6500);

    async function sprawdzWersje() {
      try {
        const odpowiedz = await fetch(adresApi, { signal: kontroler.signal });
        if (!odpowiedz.ok) return;

        const dane: unknown = await odpowiedz.json();
        if (
          typeof dane !== "object" ||
          dane === null ||
          !("blue" in dane) ||
          typeof dane.blue !== "string"
        ) {
          return;
        }

        if (dane.blue !== wersja) {
          ustawWersjeApi(dane.blue);
        }
      } catch {
        // Brak powiadomienia, jeśli nie uda się sprawdzić wersji.
      } finally {
        clearTimeout(timeoutID);
      }
    }

    void sprawdzWersje();

    return () => {
      clearTimeout(timeoutID);
      kontroler.abort();
    };
  }, []);

  if (wersjaApi === null) return null;

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 w-[min(24rem,calc(100vw-2.5rem))] rounded-xl border border-primary-200 bg-white p-5 text-slate-900 shadow-xl"
    >
      <button
        type="button"
        aria-label="Zamknij powiadomienie"
        onClick={() => ustawWersjeApi(null)}
        className="absolute right-3 top-3 rounded-full px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      >
        x
      </button>
      <p className="pr-6 text-lg font-semibold">Dostępna jest nowsza wersja bookoteki</p>
      <p className="mt-2 text-sm text-slate-600">
        Najnowsza wersja: {wersjaApi} · Twoja wersja: {wersja}
      </p>
      <a
        href="https://bookoteka.github.io/aplikacje/blue#aktualizuj"
        onClick={(zdarzenie) => {
          zdarzenie.preventDefault();
          void openUrl(zdarzenie.currentTarget.href).catch((blad: unknown) =>
            console.error("Nie udało się otworzyć linku w zewnętrznej przeglądarce.", blad),
          );
        }}
        className="mt-4 inline-block text-sm font-medium text-primary-700 underline"
      >
        Zaktualizuj bookotekę
      </a>
    </aside>
  );
}