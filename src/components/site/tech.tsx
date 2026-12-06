import { useEffect, useRef, type RefObject } from "react";
import { SectionLabel } from "@/components/site/content";
import { tools, type ToolIcon } from "@/lib/tech-data";
import { useInkReveal } from "@/lib/use-ink-reveal";

// La lista se repite tres veces para que la cinta nunca se vea vacía en pantallas anchas.
const loop = [...tools, ...tools, ...tools];

// Tinta del mouse sobre la franja: un poco más fina que en el hero, para una franja baja y ancha.
const techInk = { gridWidth: 130, dyeScale: 2, radius: 0.042, inkRadius: 0.027 };

type PaneRefs = {
  view: RefObject<HTMLDivElement | null>;
  track: RefObject<HTMLUListElement | null>;
};

// Logo de una herramienta: un dibujo de un solo color que toma el color del texto.
function ToolMark({ icon }: { icon: ToolIcon }) {
  return (
    <svg
      className="tech-icon"
      viewBox={icon.viewBox}
      fill="currentColor"
      fillRule={icon.evenOdd ? "evenodd" : undefined}
      aria-hidden="true"
      focusable="false"
    >
      {icon.paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

// El contenido de la franja. Se dibuja dos veces: la real y una copia en negativo (fondo negro, todo
// en blanco) que queda encima y solo se ve donde pasa la tinta.
function TechPane({ refs, copy = false }: { refs: PaneRefs; copy?: boolean }) {
  const Title = copy ? "p" : "h2";
  return (
    <div className="tech-pane">
      <div className="tech-inner">
        <SectionLabel number="05">Herramientas</SectionLabel>
        <Title id={copy ? undefined : "tech-title"} className="display-heading tech-title">
          Tecnologías.
        </Title>
        {!copy && (
          <p className="sr-only">
            Herramientas que uso: {tools.map((tool) => tool.name).join(", ")}.
          </p>
        )}
      </div>
      <div className="tech-marquee" ref={refs.view} aria-hidden="true">
        <ul className="tech-track" ref={refs.track}>
          {loop.map((tool, i) => (
            <li className="tech-chip" key={`${tool.name}-${i}`}>
              <ToolMark icon={tool.icon} />
              <span>{tool.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function TechSection() {
  const layerRef = useRef<HTMLDivElement>(null);
  const base: PaneRefs = {
    view: useRef<HTMLDivElement>(null),
    track: useRef<HTMLUListElement>(null),
  };
  const copy: PaneRefs = {
    view: useRef<HTMLDivElement>(null),
    track: useRef<HTMLUListElement>(null),
  };

  useInkReveal(layerRef, techInk);

  // Cinta que avanza sola: la herramienta que pasa por el centro se enciende. Se frena al pasar el mouse
  // y cuando la sección no está en pantalla. Las dos copias (real y en negativo) se mueven juntas.
  // Con "reducir movimiento" queda quieta y en varias filas.
  useEffect(() => {
    const view = base.view.current;
    const track = base.track.current;
    const copyView = copy.view.current;
    const copyTrack = copy.track.current;
    if (!view || !track || !copyView || !copyTrack) return;
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      view.classList.add("is-static");
      copyView.classList.add("is-static");
      return;
    }
    const chips = Array.from(track.children) as HTMLElement[];
    const copyChips = Array.from(copyTrack.children) as HTMLElement[];
    const first = chips[0];
    const second = chips[tools.length];
    if (!first || !second) return;
    let setWidth = 0;
    let offset = 0;
    let active = -1;
    let last = performance.now();
    let raf = 0;
    let paused = false;
    let visible = true;
    const speed = 0.05; // px por ms
    const measure = () => {
      setWidth = second.offsetLeft - first.offsetLeft;
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(64, now - last);
      last = now;
      if (!paused && setWidth > 0) offset = (offset + dt * speed) % setWidth;
      const move = `translate3d(${-offset}px,0,0)`;
      track.style.transform = move;
      copyTrack.style.transform = move;
      const mid = view.clientWidth / 2 + offset;
      let best = -1;
      let bestDistance = Infinity;
      chips.forEach((chip, i) => {
        const distance = Math.abs(chip.offsetLeft + chip.offsetWidth / 2 - mid);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      });
      if (best !== active) {
        chips[active]?.classList.remove("is-active");
        copyChips[active]?.classList.remove("is-active");
        chips[best]?.classList.add("is-active");
        copyChips[best]?.classList.add("is-active");
        active = best;
      }
      if (visible) raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    measure();
    start();
    const observer =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver((entries) => {
            visible = entries.some((entry) => entry.isIntersecting);
            if (visible) start();
          })
        : null;
    observer?.observe(view);
    // El mouse sobre una herramienta de la cinta real se refleja también en la copia en negativo.
    const over = (event: Event) => {
      const chip = (event.target as HTMLElement).closest("li");
      const i = chip ? chips.indexOf(chip) : -1;
      copyChips.forEach((c, k) => c.classList.toggle("is-hover", k === i));
    };
    const enter = () => {
      paused = true;
    };
    const leave = () => {
      paused = false;
      copyChips.forEach((c) => c.classList.remove("is-hover"));
    };
    view.addEventListener("pointerenter", enter);
    view.addEventListener("pointerleave", leave);
    view.addEventListener("pointerover", over);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      view.removeEventListener("pointerenter", enter);
      view.removeEventListener("pointerleave", leave);
      view.removeEventListener("pointerover", over);
      window.removeEventListener("resize", measure);
    };
    // Los refs son estables: el efecto corre una sola vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="tech-band" aria-labelledby="tech-title">
      <TechPane refs={base} />
      <div className="tech-ink" ref={layerRef} aria-hidden="true" inert>
        <TechPane refs={copy} copy />
      </div>
    </section>
  );
}
