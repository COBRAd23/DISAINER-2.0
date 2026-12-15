import { useEffect, useRef, useState } from "react";
import { heroArt, heroVariants } from "@/lib/hero-data";
import { radialFrontPath } from "@/lib/ink-front";
import { approach, createBubbleRenderer } from "@/lib/ink-bubble";
import {
  easeInOutCubic,
  LiquidSurface,
  liquidPath,
  loaderSeenKey,
  loaderTarget,
  loaderTiming,
  stepProgress,
} from "@/lib/loader-progress";

/**
 * Script que va en el <head>, antes de que se pinte nada: decide si hay pantalla de carga.
 * Solo al entrar por el home, una vez por visita y nunca con "reducir movimiento".
 * Si corresponde, marca <html> con la clase "is-loading" (el CSS muestra la pantalla de carga).
 * Por si el JS del sitio no llegara a correr, a los 12 s la saca igual.
 */
export const loaderHeadScript = `(function(){try{var p=location.pathname.replace(/\\/+$/,"");if(p!==""&&p!=="/en")return;if(sessionStorage.getItem("${loaderSeenKey}"))return;if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;var d=document.documentElement;d.classList.add("is-loading");setTimeout(function(){d.classList.remove("is-loading")},12000)}catch(e){}})();`;

type Phase = "appear" | "fill" | "hold" | "spread";

const loadImage = (src: string) =>
  new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });

/**
 * Pantalla de carga.
 *
 *  1) Solo el beige.
 *  2) La burbuja del llamado final es un molde invisible que se va llenando de tinta negra a medida
 *     que carga el home (fuentes e imágenes del hero): el nivel sube con olas y un vaivén de costado,
 *     más agitado al principio, y la silueta se va formando con el líquido. Llena, es la burbuja negra,
 *     que se deforma sola como siempre.
 *  3) Explota en beige: desde la burbuja crece suave una mancha de borde blando que es un agujero en
 *     la pantalla de carga, y por ahí se ve el home con su fondo, hasta que queda todo a la vista.
 *
 * Sin WebGL, una burbuja de CSS hace lo mismo: un círculo invisible que se llena con la misma
 * superficie de líquido.
 *
 * El HTML viene siempre del servidor pero está oculto: solo se ve si el script del <head> marcó
 * <html class="is-loading">. Así aparece desde el primer cuadro, antes de que cargue el JS.
 * Si el JS del sitio fallara, el mismo script del <head> la saca a los 12 s.
 */
export function SiteLoader() {
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const liquidRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    const logo = logoRef.current;
    const liquid = liquidRef.current;
    const canvas = canvasRef.current;
    if (!root || !logo || !liquid || !canvas) return;
    if (!html.classList.contains("is-loading")) {
      setDone(true);
      return;
    }

    // Lo que se espera: las fuentes y las primeras imágenes del hero.
    const tasks: Promise<unknown>[] = [document.fonts?.ready ?? Promise.resolve()];
    const portrait =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(orientation: portrait)").matches;
    const first = heroVariants[0];
    const images = portrait
      ? [heroArt.mobile.base, first?.mobile ?? first?.desktop]
      : [heroArt.desktop.base, first?.desktop];
    for (const src of images) if (src) tasks.push(loadImage(src));
    let loaded = 0;
    for (const task of tasks) task.finally(() => (loaded += 1));

    const surface = new LiquidSurface();
    // La burbuja en WebGL; si no hay, queda la de CSS (que usa "surface" para su líquido)
    const draw = createBubbleRenderer(canvas);
    if (draw) logo.classList.add("has-webgl");
    let pour = 0;

    let phase: Phase = "appear";
    let shown = 0;
    const start = performance.now();
    let last = start;
    let phaseStart = start;
    let raf = 0;
    // Centro del logo y distancia a la esquina más lejana: se miden una vez, al explotar.
    let origin = { x: 0, y: 0, cover: 0 };

    const finish = () => {
      try {
        sessionStorage.setItem(loaderSeenKey, "1");
      } catch {
        // Sin sessionStorage (modo privado estricto): la próxima vez se vuelve a ver, no pasa nada.
      }
      // La explosión ya dejó ver todo el home: se saca la pantalla de carga.
      html.classList.remove("is-loading");
      setDone(true);
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(now - last, 64);
      last = now;
      // Mientras entra líquido se agita (más al principio, menos al final); lleno, se calma de a poco
      const pouring = phase === "fill" && shown < 1 ? 0.45 + 0.55 * (1 - shown) : 0;
      pour = approach(pour, pouring, dt, 260);
      draw?.(now, { mx: 0, my: 0, hover: 0, press: 0, fill: shown >= 1 ? 1.2 : shown, pour });
      // La sombra de abajo aparece a medida que hay líquido
      logo.style.setProperty("--loader-fill", String(Math.min(1, shown * 1.4)));
      if (phase === "appear") {
        if (now - start >= loaderTiming.appearMs) phase = "fill";
      } else if (phase === "fill") {
        const target = loaderTarget(loaded / tasks.length, now - start);
        shown = stepProgress(shown, target, dt);
        if (!draw) {
          surface.step(dt, pouring);
          const d = liquidPath(liquid.clientWidth, liquid.clientHeight, shown, surface);
          liquid.style.clipPath = d ? `path('${d}')` : "inset(100% 0 0 0)";
        }
        if (shown >= 1) {
          liquid.style.clipPath = "none";
          phase = "hold";
          phaseStart = now;
        }
      } else if (phase === "hold") {
        if (now - phaseStart >= loaderTiming.holdMs) {
          const box = logo.getBoundingClientRect();
          const x = box.left + box.width / 2;
          const y = box.top + box.height / 2;
          const w = root.clientWidth;
          const h = root.clientHeight;
          origin = { x, y, cover: Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) };
          phase = "spread";
          phaseStart = now;
        }
      } else {
        // La explosión beige: un agujero con forma de mancha que crece desde el logo y deja ver el home.
        const t = Math.min(1, (now - phaseStart) / loaderTiming.spreadMs);
        const w = root.clientWidth;
        const h = root.clientHeight;
        const hole = radialFrontPath(origin.x, origin.y, origin.cover, easeInOutCubic(t), 7);
        root.style.clipPath = `path(evenodd, 'M-20 -20H${w + 20}V${h + 20}H-20Z${hole}')`;
        if (t >= 1) {
          finish();
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => cancelAnimationFrame(raf);
  }, []);

  if (done) return null;
  return (
    <div ref={rootRef} className="site-loader" aria-hidden="true">
      <div className="loader-panel">
        <div ref={logoRef} className="loader-bubble">
          <span className="loader-shadow" />
          <span className="loader-glass">
            <span ref={liquidRef} className="loader-fill" />
          </span>
          <canvas ref={canvasRef} className="loader-canvas" />
        </div>
      </div>
    </div>
  );
}
