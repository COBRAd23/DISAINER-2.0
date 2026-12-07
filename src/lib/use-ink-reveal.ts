import { useEffect, type RefObject } from "react";
import { InkEngine, type InkConfig } from "@/lib/hero-ink";

const hiddenInk = "inset(0 100% 0 0)";

export type InkRevealOptions = {
  /** También con el dedo: la tinta sigue al toque y al arrastre, sin frenar el scroll. */
  touch?: boolean;
};

/**
 * La tinta del hero siguiendo al mouse sobre una capa: donde pasa, la capa se descubre.
 * La capa suele ser una copia "en negativo" de lo que hay debajo (fondo y colores invertidos).
 *
 * - Con mouse; con el dedo solo si se pide { touch: true }. Nunca con "reducir movimiento".
 * - El motor se crea la primera vez que el mouse (o el dedo) entra en la capa, no antes.
 * - Mientras no haya tinta ni movimiento, no se gasta nada.
 */
export function useInkReveal(
  layerRef: RefObject<HTMLElement | null>,
  config: Partial<InkConfig>,
  options: InkRevealOptions = {},
) {
  const touch = options.touch === true;
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!mouse && !touch) return;

    let engine: InkEngine | null = null;
    let raf = 0;
    let running = false;

    const ensure = () => {
      if (engine) return engine;
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return null;
      engine = new InkEngine(ctx, config);
      engine.setPathSink((d) => {
        layer.style.clipPath = d ? `path(evenodd, '${d}')` : hiddenInk;
      });
      engine.resize(layer.clientWidth, layer.clientHeight);
      return engine;
    };
    const frame = (t: number) => {
      raf = 0;
      if (engine?.step(t)) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };
    const wake = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const feed = (x: number, y: number) => {
      const box = layer.getBoundingClientRect();
      if (x < box.left || x > box.right || y < box.top || y > box.bottom) return;
      const current = ensure();
      if (!current) return;
      // Si la capa está escalada con transform, se pasa la posición a su tamaño real (sin escalar).
      const kx = box.width && layer.clientWidth ? layer.clientWidth / box.width : 1;
      const ky = box.height && layer.clientHeight ? layer.clientHeight / box.height : 1;
      current.pointer((x - box.left) * kx, (y - box.top) * ky, performance.now());
      wake();
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      feed(event.clientX, event.clientY);
    };
    // Con el dedo se escuchan los eventos táctiles (pasivos): así la tinta sigue al dedo aunque la
    // página esté haciendo scroll, cosa que los pointer events cortan apenas arranca el scroll.
    const onTouch = (event: TouchEvent) => {
      const finger = event.touches[0];
      if (finger) feed(finger.clientX, finger.clientY);
    };
    const fit = () => engine?.resize(layer.clientWidth, layer.clientHeight);
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(fit) : null;
    observer?.observe(layer);
    if (mouse) window.addEventListener("pointermove", onMove, { passive: true });
    if (touch) {
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      layer.style.clipPath = "";
    };
    // La configuración es un objeto fijo que se define afuera del componente.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layerRef, touch]);
}

/**
 * Marca (con la clase "is-hover") la copia de la tarjeta que está bajo el mouse, para que su imagen se
 * acerque un poco y su título se corra. "tiles" son las tarjetas reales y "copies" las de la capa de tinta.
 */
export function useHoveredTile(
  containerRef: RefObject<HTMLElement | null>,
  tiles: string,
  copies: string,
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window.matchMedia !== "function") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const real = Array.from(container.querySelectorAll<HTMLElement>(tiles));
    const copy = Array.from(container.querySelectorAll<HTMLElement>(copies));
    let current = -1;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      let hit = -1;
      real.forEach((tile, i) => {
        const box = tile.getBoundingClientRect();
        if (
          event.clientX >= box.left &&
          event.clientX <= box.right &&
          event.clientY >= box.top &&
          event.clientY < box.bottom
        )
          hit = i;
      });
      if (hit === current) return;
      copy[current]?.classList.remove("is-hover");
      copy[hit]?.classList.add("is-hover");
      current = hit;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [containerRef, tiles, copies]);
}
