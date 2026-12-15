import { useEffect, useRef } from "react";
import { useCopy } from "@/lib/copy";
import { localizePath, useLang } from "@/lib/i18n";
import { ArrowUpRight } from "lucide-react";
import { heroArt, heroVariants } from "@/lib/hero-data";
import { InkEngine, type InkArt, type InkConfig } from "@/lib/hero-ink";
import { decayDrift, heroActive, heroScroll, pushDrift } from "@/lib/hero-scroll";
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
  const t = useCopy();
  const lang = useLang();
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
    // En pantallas táctiles el dedo hace de cursor: la tinta sigue al dedo mientras se desliza
    // (también mientras la página se mueve con el scroll) y no aparece sola.
    const total = heroVariants.length;

    let cancelled = false;
    let raf = 0;
    let running = false;
    let visible = true;
    // false cuando el hero ya quedó arriba de la pantalla: el efecto se apaga y la sección de abajo queda limpia
    let active = true;
    // Al apagarse el hover la tinta que ya está sigue unos segundos y después se desvanece (dos tiempos)
    let lingerTimer = 0;
    let fadeTimer = 0;
    // Empuje hacia abajo de la tinta, en px/s, que sale del scroll y va frenando solo
    let drift = 0;
    let lastTop = Number.NaN;
    let lastFrame = 0;
    let width = 0;
    let height = 0;
    // alto del escenario visible (sin el derrame de tinta sobre la sección de abajo)
    let stageHeight = 0;
    let index = -1;
    let lastActivity = -1e9;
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
      // El canvas es más alto que el escenario: la tinta se derrama sobre el borde de arriba de la sección siguiente
      const stageRect = stage.getBoundingClientRect();
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      // Lo que se ve del canvas dentro del escenario (en celular el canvas arranca un poco más abajo)
      stageHeight = Math.min(height, (stageRect.bottom - rect.top) || stageRect.height || height);
      const scale = Math.min(window.devicePixelRatio || 1, 1.5, 2200 / width);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const phone = mobileQuery.matches;
      engine.setConfig({
        gridWidth: phone ? Math.min(wantedGrid, 80) : wantedGrid,
        dyeScale: phone ? 2 : 3,
      });
      engine.setFocus(readFocus(base));
      engine.setSpill(height - stageHeight);
      engine.resize(width, height);
      if (index >= 0) show(index);
    };

    const frame = (t: number) => {
      raf = 0;
      if (cancelled) return;
      // Mientras haya tinta, la pieza cambia sola cada tanto.
      if (engine.isAlive && index >= 0 && t - lastSwitch > engine.getConfig().switchMs) {
        show((index + 1) % total);
      }
      drift = decayDrift(drift, lastFrame ? t - lastFrame : 16.67);
      lastFrame = t;
      engine.setDrift(drift);
      const keep = engine.step(t);
      // La tinta que ya está sigue viva aunque el hover se haya apagado
      if (keep && visible && !document.hidden) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };

    // lingering: se despierta aunque el hover esté apagado, para que la tinta que queda siga su camino
    const wake = (lingering = false) => {
      if (running || cancelled || !visible || (!active && !lingering) || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };

    // Mouse o dedo en (x, y) de la pantalla: ahí va la tinta
    const moveTo = (x: number, y: number) => {
      if (!active) return;
      // También cuenta el derrame: si el mouse entra en esa franja, la tinta sigue
      const rect = canvas.getBoundingClientRect();
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return;
      const now = performance.now();
      // Si la tinta ya se había ido, el trazo nuevo arranca con la pieza siguiente.
      if (!engine.isAlive && now - lastActivity > 700) show(index < 0 ? 0 : (index + 1) % total);
      lastActivity = now;
      engine.pointer(x - rect.left, y - rect.top, now);
      wake();
    };
    const onMove = (event: PointerEvent) => {
      // El dedo va por los eventos táctiles de abajo, que siguen llegando aunque la página se mueva
      if (event.pointerType === "touch") return;
      moveTo(event.clientX, event.clientY);
    };
    const onTouchStart = (event: TouchEvent) => {
      engine.release();
      const touch = event.touches[0];
      if (touch) moveTo(touch.clientX, touch.clientY);
    };
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) moveTo(touch.clientX, touch.clientY);
    };
    const onTouchEnd = () => engine.release();

    // Activa o apaga el efecto según cuánto del hero queda a la vista (con un margen para que no titile).
    // Al apagarse: no se hace tinta nueva, pero la que ya está sigue unos segundos (y baja con el scroll) y recién
    // después se desvanece. Al volver al hero se reactiva.
    const updateActive = () => {
      const rect = stage.getBoundingClientRect();
      // lo que se scrolleó desde la última vez: empuja la tinta hacia abajo (o hacia arriba, si se sube)
      if (!Number.isNaN(lastTop)) {
        drift = pushDrift(drift, lastTop - rect.top);
        if (drift !== 0 && engine.isAlive) wake(true);
      }
      lastTop = rect.top;
      const on = heroActive(rect.bottom, window.innerHeight, active);
      if (on === active) return;
      active = on;
      window.clearTimeout(lingerTimer);
      window.clearTimeout(fadeTimer);
      if (on) {
        canvas.style.transitionDuration = "";
        canvas.classList.remove("is-idle");
        wake();
      } else {
        lingerTimer = window.setTimeout(() => {
          canvas.style.transitionDuration = `${heroScroll.fadeMs}ms`;
          canvas.classList.add("is-idle");
          fadeTimer = window.setTimeout(() => engine.clear(), heroScroll.fadeMs + 60);
        }, heroScroll.lingerMs);
      }
    };
    let scrollTick = 0;
    const onScroll = () => {
      if (scrollTick) return;
      scrollTick = requestAnimationFrame(() => {
        scrollTick = 0;
        updateActive();
      });
    };

    layout();
    updateActive();
    const resizeObserver = new ResizeObserver(() => {
      layout();
      updateActive();
    });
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
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    // Las piezas se bajan después de que la página ya cargó, para no frenar la primera pantalla.
    const start = () => {
      if (cancelled) return;
      const first = sourceAt(0);
      if (first) void loadArt(first);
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
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(scrollTick);
      window.clearTimeout(lingerTimer);
      window.clearTimeout(fadeTimer);
      canvas.style.transitionDuration = "";
      canvas.classList.remove("is-idle");
      removeTuner?.();
    };
  }, []);

  return (
    <section className="hero-stage" ref={stageRef} aria-label={t.hero.aria}>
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
      <h1 className="sr-only">{t.hero.h1}</h1>
      <div className="hero-copy">
        <p className="hero-tagline">
          {t.hero.tagline[0]}
          <br />
          {t.hero.tagline[1]}
        </p>
        <div className="hero-links">
          <a className="hero-btn hero-btn-outline" href={localizePath("/contacto", lang)}>
            {t.hero.talk}
          </a>
          <a className="hero-btn hero-btn-fill" href={localizePath("/trabajos", lang)}>
            {t.hero.work}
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
