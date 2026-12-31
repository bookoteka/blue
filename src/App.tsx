import { useLayoutEffect, type ReactNode } from "react";
import { MemoryRouter, Navigate, Route, Routes } from "react-router-dom";

// Importy stron
import Glowna from "./pages/Glowna";
import Dodaj from "./pages/Dodaj";
import WidokKsiazki from "./pages/WidokKsiazki";
import Edytuj from "./pages/Edytuj";
import Wykresy from "./pages/Wykresy";
import Ustawienia from "./pages/Ustawienia";
  import Oaplikacji from "./pages/Ustawienia/Oaplikacji";
  import BazaDanych from "./pages/Ustawienia/BazaDanych";
  import Gatunki from "./pages/Ustawienia/Gatunki";
  import Tagi from "./pages/Ustawienia/Tagi";
  import Jezyki from "./pages/Ustawienia/Jezyki";
  import WyzwanieRoczne from "./pages/Ustawienia/WyzwanieRoczne";
  import Wyglad from "./pages/Ustawienia/Wyglad";
  import UstawieniaAO3 from "./pages/ao3/UstawieniaAO3";
import Raporty from "./pages/Raporty";
import WidokRaportu from "./pages/WidokRaportu";
import DodajFanfik from "./pages/ao3/DodajFanfik";
import EdytujFanfik from "./pages/ao3/EdytujFanfik";
import WidokFanfika from "./pages/ao3/WidokFanfika";

import { odczytajUstawieniaAO3 } from "./scripts/ao3";
import { zastosujZapisanyKolor } from "./scripts/kolory";
import ToastWersji from "./components/Toast";

export default function App() {
  useLayoutEffect(() => {
    zastosujZapisanyKolor();
  }, []);

  return (
    <MemoryRouter initialEntries={["/"]}>
      <div className="min-h-screen bg-slate-100 text-slate-900">
        <ToastWersji />
        <Routes>
          <Route path="/" element={<Glowna/>} />
          <Route path="/dodaj" element={<Dodaj/>} />
          <Route path="/ustawienia" element={<Ustawienia />}>
            <Route index element={<Oaplikacji />} />
            <Route path="baza-danych" element={<BazaDanych />} />
            <Route path="gatunki" element={<Gatunki />} />
            <Route path="tagi" element={<Tagi />} />
            <Route path="fanfiki" element={<UstawieniaAO3 />} />
            <Route path="jezyki" element={<Jezyki />} />
            <Route path="wyzwanie-roczne" element={<WyzwanieRoczne />} />
            <Route path="wyglad" element={<Wyglad />} />
          </Route>
          <Route path="/ksiazka/:id" element={<WidokKsiazki/>} />
          <Route path="/ksiazka/:id/edytuj" element={<Edytuj/>} />
          <Route
            path="/ao3/dodaj"
            element={
              <WymagajWlaczeniaFanfikow>
                <DodajFanfik />
              </WymagajWlaczeniaFanfikow>
            }
          />
          <Route
            path="/ao3/:id/edytuj"
            element={
              <WymagajWlaczeniaFanfikow>
                <EdytujFanfik />
              </WymagajWlaczeniaFanfikow>
            }
          />
          <Route
            path="/ao3/:id"
            element={
              <WymagajWlaczeniaFanfikow>
                <WidokFanfika />
              </WymagajWlaczeniaFanfikow>
            }
          />
          <Route path="/wykresy" element={<Wykresy/>} />
          <Route path="/raporty" element={<Raporty />} />
          <Route path="/raporty/:nazwaPliku" element={<WidokRaportu />} />
        </Routes>
      </div>
    </MemoryRouter>
  )
}

function WymagajWlaczeniaFanfikow({
  children,
}: {
  children: ReactNode;
}) {
  let pokazywacFanfiki = false;
  try {
    pokazywacFanfiki = odczytajUstawieniaAO3().pokazywacFanfiki;
  } catch (bladOdczytu) {
    console.error("Błąd podczas odczytywania ustawień AO3:", bladOdczytu);
  }

  return pokazywacFanfiki ? children : <Navigate replace to="/" />;
}