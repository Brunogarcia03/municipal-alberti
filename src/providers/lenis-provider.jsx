"use client";

import "lenis/dist/lenis.css";
import { ReactLenis } from "lenis/dist/lenis-react";

// Siempre se renderiza <ReactLenis>: si el tipo de elemento cambiara después
// de hidratar (Fragment -> ReactLenis), React desmontaría y remontaría toda la app.
// En pantallas táctiles Lenis ya usa el scroll nativo (syncTouch: false por defecto),
// así que no hace falta desactivarlo a mano en mobile.
const LenisScrollProvider = ({ children }) => {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.5,
        smoothWheel: true,
        prevent: (node) => node.id === "scroller-modal",
      }}
    >
      {children}
    </ReactLenis>
  );
};

export default LenisScrollProvider;
