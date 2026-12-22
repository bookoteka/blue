// Strona ustawień - rout: /ustawienia

import { Link, NavLink, Outlet } from "react-router-dom";

const podstronyUstawien = [
  { sciezka: "/ustawienia", nazwa: "O aplikacji", dokladna: true },
  { sciezka: "/ustawienia/baza-danych", nazwa: "Baza danych", dokladna: false },
  { sciezka: "/ustawienia/gatunki", nazwa: "Gatunki", dokladna: false },
  { sciezka: "/ustawienia/tagi", nazwa: "Tagi", dokladna: false },
  { sciezka: "/ustawienia/fanfiki", nazwa: "Fanfiki", dokladna: false },
  { sciezka: "/ustawienia/jezyki", nazwa: "Języki", dokladna: false },
  {
    sciezka: "/ustawienia/wyzwanie-roczne",
    nazwa: "Wyzwanie roczne",
    dokladna: false,
  },
  { sciezka: "/ustawienia/wyglad", nazwa: "Wygląd", dokladna: false },
];

export default function Ustawienia() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="mb-8 text-4xl font-bold text-primary-900">Ustawienia</h1>
        <Link
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900"
          to="/"
        >
          <svg
            className="h-4 w-4 fill-current"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M15.41 16.59 10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z" />
          </svg>
          Strona główna
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
        <nav
          aria-label="Podstrony ustawień"
          className="flex flex-col space-y-2 md:col-span-1"
        >
          {podstronyUstawien.map((podstrona) => (
            <NavLink
              end={podstrona.dokladna}
              key={podstrona.sciezka}
              to={podstrona.sciezka}
              className={({ isActive }) =>
                `rounded-lg px-4 py-2 text-left text-lg font-medium transition-colors ${
                  isActive
                    ? "bg-primary-600 text-white"
                    : "text-slate-700 hover:bg-primary-100"
                }`
              }
            >
              {podstrona.nazwa}
            </NavLink>
          ))}
        </nav>

        <section className="min-h-75 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:col-span-3">
          <Outlet />
        </section>
      </div>
    </main>
  );
}
