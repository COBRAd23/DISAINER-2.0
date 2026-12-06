import { useEffect, type RefObject } from "react";
import { InkEngine, type InkConfig } from "@/lib/hero-ink";

const hiddenInk = "inset(0 100% 0 0)";

/**
 * La tinta del hero siguiendo al mouse sobre una capa: donde pasa, la capa se descubre.
 * La capa suele ser una copia "en negativo" de lo que hay debajo (fondo y colores invertidos).
 *
 * - Solo con mouse (no en pantallas táctiles) y sin "reducir movimiento".
 * - El motor se crea la primera vez que el mouse entra en la capa, no antes.
 * - Mientras no haya tinta ni movimiento, no se gasta nada.
 */
export function useInkReveal(layerRef: RefObject<HTMLElement | null>, config: Partial<InkConfig>) {
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || typeof window.matchMedia !== "function") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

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
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = layer.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        return;
      const current = ensure();
      if (!current) return;
      current.pointer(event.clientX - box.left, event.clientY - box.top, performance.now());
      wake();
    };
    const fit = () => engine?.resize(layer.clientWidth, layer.clientHeight);
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(fit) : null;
    observer?.observe(layer);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("pointermove", onMove);
      layer.style.clipPath = "";
    };
    // La configuración es un objeto fijo que se define afuera del componente.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layerRef]);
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
