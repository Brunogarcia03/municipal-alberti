"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { twMerge } from "tailwind-merge";
import { isExternalHref } from "@/utils/tools";

// Con `href` se renderiza como <Link> (antes se usaba <Link><Button/></Link>,
// que es un <button> dentro de un <a>: HTML inválido y doble foco con teclado).
// Sin `href` es un <button>, por defecto type="button": los formularios tienen
// que pedir type="submit" de forma explícita.
const Button = ({
  children,
  className,
  classnameFlair,
  href,
  target,
  rel,
  type = "button",
  disabled = false,
  onClick,
  ...rest
}) => {
  const buttonRef = useRef(null);
  const flairRef = useRef(null);

  useEffect(() => {
    const button = buttonRef.current;
    const flair = flairRef.current;
    if (!button || !flair) return;

    const xSet = gsap.quickSetter(flair, "xPercent");
    const ySet = gsap.quickSetter(flair, "yPercent");

    // quickTo reutiliza un único tween: antes cada mousemove creaba uno nuevo.
    const xTo = gsap.quickTo(flair, "xPercent", {
      duration: 0.5,
      ease: "power2",
    });
    const yTo = gsap.quickTo(flair, "yPercent", {
      duration: 0.5,
      ease: "power2",
    });

    const getXY = (e) => {
      const { left, top, width, height } = button.getBoundingClientRect();

      const x = gsap.utils.pipe(
        gsap.utils.mapRange(0, width, 0, 100),
        gsap.utils.clamp(0, 100),
      )(e.clientX - left);

      const y = gsap.utils.pipe(
        gsap.utils.mapRange(0, height, 0, 100),
        gsap.utils.clamp(0, 100),
      )(e.clientY - top);

      return { x, y };
    };

    const handleEnter = (e) => {
      const { x, y } = getXY(e);
      xSet(x);
      ySet(y);

      gsap.to(flair, {
        scale: 1,
        duration: 0.6,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const handleLeave = (e) => {
      const { x, y } = getXY(e);

      gsap.killTweensOf(flair);

      gsap.to(flair, {
        xPercent: x > 90 ? x + 20 : x < 10 ? x - 20 : x,
        yPercent: y > 90 ? y + 20 : y < 10 ? y - 20 : y,
        scale: 0,
        duration: 0.6,
        ease: "power2.out",
      });
    };

    const handleMove = (e) => {
      const { x, y } = getXY(e);
      xTo(x);
      yTo(y);
    };

    button.addEventListener("mouseenter", handleEnter);
    button.addEventListener("mouseleave", handleLeave);
    button.addEventListener("mousemove", handleMove);

    return () => {
      button.removeEventListener("mouseenter", handleEnter);
      button.removeEventListener("mouseleave", handleLeave);
      button.removeEventListener("mousemove", handleMove);
      gsap.killTweensOf(flair);
    };
  }, []);

  const classes = twMerge(
    "relative inline-flex items-center justify-center rounded-full border-2 border-white bg-black px-6 py-3 font-semibold text-white hover:text-black hover:border-black transition-colors duration-150 group cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
    className,
  );

  const content = (
    <>
      {/* Flair contenido y recortado */}
      <span className="absolute inset-0 overflow-hidden rounded-md pointer-events-none">
        <span
          ref={flairRef}
          className="absolute inset-0 scale-0 pointer-events-none"
        >
          <span
            className={twMerge(
              "absolute left-0 top-0 w-[200%] aspect-square rounded-full bg-white -translate-x-1/2 -translate-y-1/2",
              classnameFlair,
            )}
          />
        </span>
      </span>
      {/* Children siempre visible */}
      <span className="relative z-10 text-nowrap">{children}</span>
    </>
  );

  if (href) {
    // Las URLs externas (PDF de Strapi, Cloudinary, etc.) van como <a> común:
    // el prefetch de <Link> no aporta nada fuera del sitio y no conviene
    // aplicarlo a destinos que se cargan desde el CMS.
    const LinkTag = isExternalHref(href) ? "a" : Link;
    return (
      <LinkTag
        ref={buttonRef}
        href={href}
        target={target}
        rel={target === "_blank" ? (rel ?? "noopener noreferrer") : rel}
        className={classes}
        onClick={onClick}
        {...rest}
      >
        {content}
      </LinkTag>
    );
  }

  return (
    <button
      ref={buttonRef}
      type={type}
      disabled={disabled}
      className={classes}
      onClick={onClick}
      {...rest}
    >
      {content}
    </button>
  );
};

export default Button;
