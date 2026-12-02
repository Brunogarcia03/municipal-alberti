"use client";

import { cloneElement, useEffect, useRef } from "react";

const BlurOut = ({ yPercent = 20, delay = 0.5, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let ctx = null;
    let cancelled = false;

    (async () => {
      const { articleAnimation } = await import("@/utils/constants/animations");
      // Si el componente se desmontó mientras cargaba el módulo, no animar.
      if (cancelled) return;
      ctx = articleAnimation(element, yPercent, delay);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [yPercent, delay]);

  return cloneElement(children, {
    ref,
    className: `${children.props.className ?? ""} overflow-hidden`,
  });
};

export default BlurOut;
