"use client";

import { createContext, useContext } from "react";

// Las redes se piden una sola vez en el servidor (layout) y se comparten
// con Header y Footer, sin fetch desde el navegador.
const RedesContext = createContext(null);

export const RedesProvider = ({ redes, children }) => (
  <RedesContext.Provider value={redes}>{children}</RedesContext.Provider>
);

export const useRedes = () => useContext(RedesContext);
