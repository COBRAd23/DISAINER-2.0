import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { heroArt, heroVariants } from "@/lib/hero-data";
import { InkEngine, type InkArt, type InkConfig } from "@/lib/hero-ink";
import { isTunerRequested, mountTuner } from "@/lib/hero-tuner";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Lee el object-position del CSS, así la tinta recorta las piezas igual que se recorta la base.
function readFocus(el: HTMLElement) {
  const [px = "50%", py = "50%"] = getComputedStyle(el).objectPosition.split(" ");
  const toFraction = (value: string) => {
    const n = Number.parseFloat(value);
    return Number.isFinite(n) && value.endsWith("%") ? n / 100 : 0.5;
  };
  return { x: toFraction(px), y: toFraction(py) };
}

export function HeroStage() {
  const stageRef = useRef<HTMLElement>(null);
  const baseRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const base = baseRef.current;
    if (!stage || !canvas || !base) return;
    if (typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const view = canvas.getContext("2d");
    if (!view) return;

    const engine = new InkEngine(view);
    const mobileQuery = window.matchMedia("(max-width: 760px)");
    // En pantallas táctiles no hay mouse: la tinta se mueve sola (y también sigue al dedo).
    const auto = window.matchMedia("(pointer: coarse)").matches;
    const total = heroVariants.length;

    let cancelled = false;
    let raf = 0;
    let running = false;
    let visible = true;
    let width = 0;
    let height = 0;
    let index = -1;
    let lastActivity = -1e9;
    let manualUntil = 0;
    let lastSwitch = 0;
    // Detalle del fluido pedido; en celular se usa menos para cuidar la batería.
    let wantedGrid = engine.getConfig().gridWidth;
    const cache = new Map<string, Promise<InkArt | null>>();

    const sourceAt = (i: number) => {
      const v = heroVariants[i];
      if (!v) return null;
      return mobileQuery.matches && v.mobile ? v.mobile : v.desktop;
    };

    const loadArt = (src: string) => {
      let promise = cache.get(src);
      if (!promise) {
        promise = loadImage(src).then((img) =>
          img ? { image: img, width: img.naturalWidth, height: img.naturalHeight } : null,
        );
        cache.set(src, promise);
      }
      return promise;
    };

    const show = (i: number) => {
      index = i;
      lastSwitch = performance.now();
      const src = sourceAt(i);
      if (src) {
        void loadArt(src).then((art) => {
          if (!cancelled && index === i && art) engine.setArt(art, performance.now());
        });
      }
      const next = sourceAt((i + 1) % total);
      if (next) void loadArt(next);
    };

    const layout = () => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      const scale = Math.min(window.devicePixelRatio || 1, 1.5, 2200 / width);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const phone = mobileQuery.matches;
      engine.setConfig({
        gridWidth: phone ? Math.min(wantedGrid, 80) : wantedGrid,
        dyeScale: phone ? 2 : 3,
      });
      engine.setFocus(readFocus(base));
      engine.resize(width, height);
      if (index >= 0) show(index);
    };

    const frame = (t: number) => {
      raf = 0;
      if (cancelled) return;
      if (auto && visible && t > manualUntil) {
        engine.pointer(
          width * (0.5 + 0.34 * Math.sin(t * 0.0009)),
          height * (0.5 + 0.3 * Math.sin(t * 0.0013 + 1.3)),
          t,
        );
        if (index < 0) show(0);
      }
      // Mientras haya tinta, la pieza cambia sola cada tanto.
      if (engine.isAlive && index >= 0 && t - lastSwitch > engine.getConfig().switchMs) {
        show((index + 1) % total);
      }
      const keep = engine.step(t);
      if ((keep || auto) && visible && !document.hidden) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (running || cancelled || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };

    const onMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        return;
      const now = performance.now();
      // Si la tinta ya se había ido, el trazo nuevo arranca con la pieza siguiente.
      if (!engine.isAlive && now - lastActivity > 700) show(index < 0 ? 0 : (index + 1) % total);
      lastActivity = now;
      manualUntil = now + 2500;
      engine.pointer(event.clientX - rect.left, event.clientY - rect.top, now);
      wake();
    };

    layout();
    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(stage);
    const intersection = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) wake();
      else engine.clear();
    });
    intersection.observe(stage);
    const onVisibility = () => wake();
    document.addEventListener("visibilitychange", onVisibility);
    mobileQuery.addEventListener("change", layout);
    window.addEventListener("pointermove", onMove, { passive: true });

    // Las piezas se bajan después de que la página ya cargó, para no frenar la primera pantalla.
    const start = () => {
      if (cancelled) return;
      const first = sourceAt(0);
      if (first) void loadArt(first);
      if (auto) wake();
    };
    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(start)
        : window.setTimeout(start, 800);

    // Panel de ajuste (solo con ?tinta en la dirección)
    const removeTuner = isTunerRequested()
      ? mountTuner(engine, (partial: Partial<InkConfig>, rebuild: boolean) => {
          if (typeof partial.gridWidth === "number") wantedGrid = partial.gridWidth;
          engine.setConfig(partial);
          if (rebuild) layout();
          wake();
        })
      : null;

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      mobileQuery.removeEventListener("change", layout);
      window.removeEventListener("pointermove", onMove);
      removeTuner?.();
    };
  }, []);

  return (
    <section className="hero-stage" ref={stageRef} aria-label="Presentación">
      <picture>
        <source media="(max-width: 760px)" srcSet={heroArt.mobile.base} />
        <img
          ref={baseRef}
          className="hero-base"
          src={heroArt.desktop.base}
          alt=""
          width={heroArt.desktop.width}
          height={heroArt.desktop.height}
          fetchPriority="high"
          decoding="async"
          draggable={false}
        />
      </picture>
      <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
      <h1 className="sr-only">DISAINER — Diseñador gráfico, branding y diseño web en Zárate</h1>
      <div className="hero-copy">
        <p className="hero-tagline">
          Diseñar es decidir.
          <br />
          Lo demás sobra.
        </p>
        <div className="hero-links">
          <a className="hero-btn hero-btn-outline" href="/contacto">
            Hablemos ahora
          </a>
          <a className="hero-btn hero-btn-fill" href="/trabajos">
            Ver trabajos
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
      <span className="hero-sign" aria-hidden="true">
        DISAINER
      </span>
    </section>
  );
}
