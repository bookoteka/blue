//@ts-ignore
import { describe, expect, it } from "bun:test";

import {
  filtrujFanfikiWedlugOkresu,
  obliczStronyFanfika,
} from "../src/scripts/ao3";

describe("obliczStronyFanfika", () => {
  it("zaokrągla liczbę stron do najbliższej strony", () => {
    expect(obliczStronyFanfika(700, 280)).toBe(3);
    expect(obliczStronyFanfika(420, 280)).toBe(2);
  });

  it("odrzuca nieprawidłową liczbę słów i wyznacznik", () => {
    expect(() => obliczStronyFanfika(0, 280)).toThrow();
    expect(() => obliczStronyFanfika(500, 301)).toThrow();
  });
});

describe("filtrujFanfikiWedlugOkresu", () => {
  const fanfiki = [
    { tytul: "Wrześniowy", miesiac: 9, rok: 2025 },
    { tytul: "Grudniowy", miesiac: 12, rok: 2025 },
    { tytul: "Grudniowy z innego roku", miesiac: 12, rok: 2024 },
  ];

  it("uwzględnia wyłącznie fanfiki z wybranego miesiąca i roku", () => {
    expect(filtrujFanfikiWedlugOkresu(fanfiki, 2025, 12)).toEqual([
      fanfiki[1],
    ]);
  });

  it("uwzględnia wszystkie miesiące wybranego roku w raporcie rocznym", () => {
    expect(filtrujFanfikiWedlugOkresu(fanfiki, 2025)).toEqual([
      fanfiki[0],
      fanfiki[1],
    ]);
  });
});
