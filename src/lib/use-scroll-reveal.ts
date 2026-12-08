import { useEffect, type RefObject } from "react";

/**
 * Hace aparecer con el scroll los elementos de un contenedor: cada uno sube un poco y se descubre de
 * abajo hacia arriba cuando entra en pantalla (la animación está en styles.css, clase "is-armed").
 * "delayOf" da el retraso de cada uno, para que los de una misma fila salgan uno tras otro.
 * "resetKey": si cambia (por ejemplo, al pasar a otro proyecto), se vuelve a armar todo.
 * Con "reducir movimiento" o sin IntersectionObserver no hace nada: todo se ve desde el principio.
 */
export function useScrollReveal(
  containerRef: RefObject<HTMLElement | null>,
  selector: string,
  delayOf: (index: number) => number = () => 0,
  resetKey?: unknown,
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(container.querySelectorAll<HTMLElement>(selector));
    container.classList.add("is-armed");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.style.setProperty("--reveal-delay", `${delayOf(items.indexOf(el))}ms`);
          el.classList.add("is-in");
          observer.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
      container.classList.remove("is-armed");
      items.forEach((item) => item.classList.remove("is-in"));
    };
    // delayOf es una función fija: no hace falta volver a armar todo si cambia de identidad
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, selector, resetKey]);
}
