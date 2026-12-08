import { useEffect, useRef } from "react";
import { useCopy } from "@/lib/copy";
import { localizePath, useLang } from "@/lib/i18n";
import { approach, createBubbleRenderer, type BubbleState } from "@/lib/ink-bubble";

/**
 * Burbuja de tinta negra que se mueve sola, brilla, se estira hacia el mouse y es un botón que lleva a
 * Contacto. Si el navegador no tiene WebGL, queda una burbuja de CSS. Fuera de pantalla no se dibuja.
 * Con "reducir movimiento" se dibuja quieta.
 */
export function InkBubble() {
  const t = useCopy();
  const lang = useLang();
  const linkRef = useRef<HTMLAnchorElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const link = linkRef.current;
    const canvas = canvasRef.current;
    if (!link || !canvas) return;
    const draw = createBubbleRenderer(canvas);
    if (!draw) return;
    link.classList.add("has-webgl");

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state: BubbleState = { mx: 0, my: 0, hover: 0, press: 0 };
    const target = { mx: 0, my: 0, hover: 0, press: 0 };
    if (reduced) {
      draw(4000, state);
      return;
    }

    // El mouse cuenta en toda el área de alrededor de la burbuja (el doble de su tamaño)
    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const dx = (event.clientX - cx) / (box.width / 2);
      const dy = (event.clientY - cy) / (box.height / 2);
      const dist = Math.hypot(dx, dy);
      target.hover = dist < 2 ? 1 - Math.max(0, dist - 1) : 0;
      const k = Math.min(1, dist) / Math.max(dist, 0.001);
      target.mx = dx * k;
      target.my = dy * k;
    };
    const onLeave = () => {
      target.hover = 0;
      target.press = 0;
    };
    const onDown = () => (target.press = 1);
    const onUp = () => (target.press = 0);

    let raf = 0;
    let last = performance.now();
    let visible = false;
    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(now - last, 64);
      last = now;
      state.mx = approach(state.mx, target.mx, dt, 180);
      state.my = approach(state.my, target.my, dt, 180);
      state.hover = approach(state.hover, target.hover, dt, 260);
      state.press = approach(state.press, target.press, dt, 90);
      draw(now, state);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const observer =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(([entry]) => {
            visible = entry?.isIntersecting ?? false;
            start();
          })
        : null;
    if (observer) observer.observe(link);
    else {
      visible = true;
      start();
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", start);
    link.addEventListener("pointerleave", onLeave);
    link.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", start);
      link.removeEventListener("pointerleave", onLeave);
      link.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <a ref={linkRef} href={localizePath("/contacto", lang)} className="ink-bubble" aria-label={t.common.bubbleAria}>
      <span className="ink-bubble-fallback" aria-hidden="true" />
      <canvas ref={canvasRef} className="ink-bubble-canvas" aria-hidden="true" />
    </a>
  );
}
