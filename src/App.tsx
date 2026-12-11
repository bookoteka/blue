import { useLayoutEffect } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

// Importy stron
import Glowna from "./pages/Glowna";
import Dodaj from "./pages/Dodaj";
import WidokKsiazki from "./pages/WidokKsiazki";
import Edytuj from "./pages/Edytuj";
import Wykresy from "./pages/Wykresy";
import Ustawienia from "./pages/Ustawienia";
  import Oaplikacji from "./pages/Ustawienia/Oaplikacji";
  import Gatunki from "./pages/Ustawienia/Gatunki";
  import Tagi from "./pages/Ustawienia/Tagi";
  import Jezyki from "./pages/Ustawienia/Jezyki";
  import WyzwanieRoczne from "./pages/Ustawienia/WyzwanieRoczne";
  import Wyglad from "./pages/Ustawienia/Wyglad";
import Raporty from "./pages/Raporty";
import WidokRaportu from "./pages/WidokRaportu";

import { zastosujZapisanyKolor } from "./scripts/kolory";

export default function App() {
  useLayoutEffect(() => {
    zastosujZapisanyKolor();
  }, []);

  return (
    <MemoryRouter initialEntries={["/"]}>
      <div className="min-h-screen bg-slate-100 text-slate-900">
        <Routes>
          <Route path="/" element={<Glowna/>} />
          <Route path="/dodaj" element={<Dodaj/>} />
          <Route path="/ustawienia" element={<Ustawienia />}>
            <Route index element={<Oaplikacji />} />
            <Route path="gatunki" element={<Gatunki />} />
            <Route path="tagi" element={<Tagi />} />
            <Route path="jezyki" element={<Jezyki />} />
            <Route path="wyzwanie-roczne" element={<WyzwanieRoczne />} />
            <Route path="wyglad" element={<Wyglad />} />
          </Route>
          <Route path="/ksiazka/:id" element={<WidokKsiazki/>} />
          <Route path="/ksiazka/:id/edytuj" element={<Edytuj/>} />
          <Route path="/wykresy" element={<Wykresy/>} />
          <Route path="/raporty" element={<Raporty />} />
          <Route path="/raporty/:nazwaPliku" element={<WidokRaportu />} />
        </Routes>
      </div>
    </MemoryRouter>
  )
}