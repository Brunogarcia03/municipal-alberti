import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(CustomEase, SplitText, ScrollTrigger);

const osmoEase = CustomEase.create("osmo-ease", "0.625, 0.05, 0, 1");

function wordsAnimation(ref, yPercent = 200, opacity = 0, delay = 0) {
  useGSAP(
    () => {
      let split = new SplitText(ref.current, {
        type: "words",
      });

      gsap.fromTo(
        split.words,
        { yPercent, opacity: opacity },
        {
          yPercent: 0,
          duration: 0.6,
          opacity: 1,
          delay,
          stagger: 0.06,
          scrollTrigger: ref.current,
          ease: "osmo-ease",
        },
      );
    },
    { scope: ref },
  );
}

function linesAnimation(ref, yPercent = 200, opacity = 0, delay = 0) {
  useGSAP(
    () => {
      let split = new SplitText(ref.current, {
        type: "lines",
      });

      gsap.fromTo(
        split.lines,
        { yPercent, opacity: opacity },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.6,
          delay,
          stagger: 0.06,
          scrollTrigger: ref.current,
          ease: "osmo-ease",
        },
      );
    },
    { scope: ref },
  );
}

// Anima UN elemento (antes recibía un selector de clase y animaba todos los
// .blur-out de la página desde cada instancia: N instancias = N² tweens).
// Devuelve el gsap.context para poder revertirlo (tween + ScrollTrigger).
function articleAnimation(element, yPercent = 20, delay = 0.5) {
  if (!element) return null;

  return gsap.context(() => {
    gsap.fromTo(
      element,
      { filter: "blur(12px)", opacity: 0.5, yPercent },
      {
        filter: "blur(0px)",
        opacity: 1,
        yPercent: 0,
        duration: 0.8,
        delay,
        scrollTrigger: {
          trigger: element,
          start: "top 80%",
          once: true,
        },
        ease: "power2.out",
        // Al terminar se quita el filter: un blur(0px) residual sigue
        // forzando una capa de composición por cada tarjeta.
        clearProps: "filter",
      },
    );
  });
}

export { osmoEase, wordsAnimation, linesAnimation, articleAnimation };
