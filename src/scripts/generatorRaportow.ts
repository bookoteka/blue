import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";

import { zapiszRaportPdf } from "./raporty";

function poczekajNaRenderowanie(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

export async function wygenerujPdf(
  komponentSzablonu: ReactNode,
): Promise<Uint8Array> {
  const kontener = document.createElement("div");
  Object.assign(kontener.style, {
    position: "fixed",
    left: "-10000px",
    top: "0",
    width: "794px",
    backgroundColor: "#ffffff",
  });
  document.body.appendChild(kontener);

  const korzen = createRoot(kontener);
  try {
    korzen.render(komponentSzablonu);
    await poczekajNaRenderowanie();
    await document.fonts.ready;

    const element = kontener.firstElementChild;
    if (!(element instanceof HTMLElement)) {
      throw new Error("Nie udało się wyrenderować szablonu raportu.");
    }

    const canvas = await html2canvas(element, {
      backgroundColor: "#ffffff",
      logging: false,
      scale: 2,
      useCORS: true,
      width: 794,
      windowWidth: 794,
    });

    const dokumentPdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });
    const szerokoscStronyMm = 210;
    const wysokoscStronyPx = canvas.width * (297 / szerokoscStronyMm);
    const tolerancjaZaokragleniaPx = Math.max(
      2,
      Math.ceil(canvas.width / 794) * 2,
    );
    const skalaCanvas = canvas.width / element.getBoundingClientRect().width;
    const wierszeRaportu = Array.from(
      element.querySelectorAll("[data-raport-wiersz]"),
    )
      .map((wiersz) => {
        const prostokat = wiersz.getBoundingClientRect();
        const gora = prostokat.top - element.getBoundingClientRect().top;
        const dol = prostokat.bottom - element.getBoundingClientRect().top;
        return {
          gora: gora * skalaCanvas,
          dol: dol * skalaCanvas,
        };
      })
      .filter(({ gora, dol }) => dol > 0 && gora < canvas.height)
      .sort((a, b) => a.dol - b.dol);
    const graniceNotatek = Array.from(
      element.querySelectorAll("[data-raport-notatki]"),
    ).flatMap((sekcja) => {
      const granicaGory =
        (sekcja.getBoundingClientRect().top -
          element.getBoundingClientRect().top) *
        skalaCanvas;
      const granicaDolu =
        (sekcja.getBoundingClientRect().bottom -
          element.getBoundingClientRect().top) *
        skalaCanvas;
      const trescNotatek = sekcja.querySelector(
        "[data-raport-tresc-notatek]",
      );

      if (!trescNotatek) return [granicaGory, granicaDolu];

      const zakresNotatek = document.createRange();
      zakresNotatek.selectNodeContents(trescNotatek);
      const graniceLinii = Array.from(zakresNotatek.getClientRects()).map(
        (prostokat) =>
          (prostokat.bottom - element.getBoundingClientRect().top) *
          skalaCanvas,
      );

      return [granicaGory, ...graniceLinii, granicaDolu];
    });
    const bezpieczneGranice = [
      ...wierszeRaportu.flatMap(({ gora, dol }) => [gora, dol]),
      ...graniceNotatek,
    ]
      .filter((granica) => granica > 0 && granica < canvas.height)
      .sort((a, b) => a - b);

    let poczatekStronyPx = 0;
    let numerStrony = 0;
    while (poczatekStronyPx < canvas.height) {
      const ostatniaStrona =
        canvas.height - poczatekStronyPx <=
        wysokoscStronyPx + tolerancjaZaokragleniaPx;
      const docelowaGranicaPx = ostatniaStrona
        ? canvas.height
        : poczatekStronyPx + wysokoscStronyPx;
      const ostatniaBezpiecznaGranica = bezpieczneGranice
        .filter(
          (granica) =>
            granica > poczatekStronyPx + 1 && granica <= docelowaGranicaPx,
        )
        .pop();
      const pierwszaBezpiecznaGranica = bezpieczneGranice.find(
        (granica) => granica > poczatekStronyPx + 1,
      );
      const koniecStronyPx = ostatniaStrona
        ? canvas.height
        : ostatniaBezpiecznaGranica ??
          pierwszaBezpiecznaGranica ??
          docelowaGranicaPx;
      const wysokoscFragmentuPx = koniecStronyPx - poczatekStronyPx;
      if (wysokoscFragmentuPx <= 0) {
        throw new Error("Nie udało się podzielić raportu na strony PDF.");
      }
      const fragmentCanvas = document.createElement("canvas");
      fragmentCanvas.width = canvas.width;
      fragmentCanvas.height = wysokoscFragmentuPx;

      const kontekst = fragmentCanvas.getContext("2d");
      if (!kontekst) {
        throw new Error("Nie udało się przygotować strony raportu PDF.");
      }

      kontekst.fillStyle = "#ffffff";
      kontekst.fillRect(0, 0, fragmentCanvas.width, fragmentCanvas.height);
      kontekst.drawImage(
        canvas,
        0,
        poczatekStronyPx,
        canvas.width,
        wysokoscFragmentuPx,
        0,
        0,
        fragmentCanvas.width,
        fragmentCanvas.height,
      );

      if (numerStrony > 0) dokumentPdf.addPage();
      dokumentPdf.addImage(
        fragmentCanvas.toDataURL("image/png"),
        "PNG",
        0,
        0,
        szerokoscStronyMm,
        Math.min(
          (wysokoscFragmentuPx / canvas.width) * szerokoscStronyMm,
          297,
        ),
      );

      poczatekStronyPx = koniecStronyPx;
      numerStrony += 1;
    }

    return new Uint8Array(dokumentPdf.output("arraybuffer"));
  } finally {
    korzen.unmount();
    kontener.remove();
  }
}

export async function wygenerujRaportPdf(
  komponentSzablonu: ReactNode,
  nazwaPliku: string,
): Promise<void> {
  const zawartosc = await wygenerujPdf(komponentSzablonu);
  await zapiszRaportPdf(nazwaPliku, zawartosc);
}
