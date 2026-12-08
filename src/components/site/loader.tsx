import { useEffect, useRef, useState } from "react";
import { heroArt, heroVariants } from "@/lib/hero-data";
import { radialFrontPath } from "@/lib/ink-front";
import {
  easeInOutCubic,
  LiquidSurface,
  liquidPath,
  loaderSeenKey,
  loaderTarget,
  loaderTiming,
  stepProgress,
} from "@/lib/loader-progress";

/** El logo que se llena de tinta (PNG negro con fondo transparente). */
export const loaderLogo = { src: "/images/logo.png", width: 2925, height: 761 };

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
 *  2) El logo es un jarro de vidrio invisible que se llena de tinta, visto de costado: el nivel sube
 *     a medida que carga el home (fuentes e imágenes del hero) y la superficie se mueve con el chorro
 *     que cae, con ondas que van y vuelven y un vaivén de lado a lado. Al llenarse, se calma.
 *  3) Lleno, explota en beige: desde el logo crece suave una mancha de borde blando que es un agujero
 *     en la pantalla de carga, y por ahí se ve el home con su fondo, hasta que queda todo a la vista.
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

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    const logo = logoRef.current;
    const liquid = liquidRef.current;
    if (!root || !logo || !liquid) return;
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

    // El llenado arranca cuando la máscara del logo está lista (o a los 700 ms, lo que pase primero).
    let readyAt = 0;
    const ready = () => {
      if (!readyAt) readyAt = performance.now();
    };
    loadImage(loaderLogo.src).then(ready);
    const readyTimer = window.setTimeout(ready, 700);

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
      if (phase === "appear") {
        if (readyAt && now - readyAt >= loaderTiming.appearMs) phase = "fill";
      } else if (phase === "fill") {
        const target = loaderTarget(loaded / tasks.length, now - start);
        shown = stepProgress(shown, target, dt);
        // Mientras entra líquido, el chorro agita la superficie (más al principio, menos al final)
        surface.step(dt, shown < 1 ? 0.45 + 0.55 * (1 - shown) : 0);
        const d = liquidPath(liquid.clientWidth, liquid.clientHeight, shown, surface);
        liquid.style.clipPath = d ? `path('${d}')` : "inset(100% 0 0 0)";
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

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(readyTimer);
    };
  }, []);

  if (done) return null;
  return (
    <div
      ref={rootRef}
      className="site-loader"
      aria-hidden="true"
      style={{ ["--loader-logo" as string]: `url("${loaderLogo.src}")` }}
    >
      <div className="loader-panel">
        <div ref={logoRef} className="loader-logo">
          <span ref={liquidRef} className="loader-fill" />
        </div>
      </div>
    </div>
  );
}
