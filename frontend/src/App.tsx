import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Cadre } from "./composants/Cadre";
import { useLangue } from "./lib/langue";
import { Jeu } from "./pages/Jeu";
import { Methode } from "./pages/Methode";
import { Plats } from "./pages/Plats";
import { Reconnaitre } from "./pages/Reconnaitre";

export function App() {
  useLangue();
  const { pathname } = useLocation();
  useEffect(() => {
    // Sans accolades, React prendrait la promesse que renvoie scrollTo dans les Chrome récents pour une fonction de nettoyage
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <Cadre>
      <Routes>
        <Route path="/jeu" element={<Jeu />} />
        <Route path="/plats/:id?" element={<Plats />} />
        <Route path="/methode" element={<Methode />} />
        <Route path="*" element={<Reconnaitre />} />
      </Routes>
    </Cadre>
  );
}
