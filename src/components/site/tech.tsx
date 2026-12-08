import { useEffect, useRef } from "react";
import { useCopy } from "@/lib/copy";
import { SectionLabel } from "@/components/site/content";
import { tools, type ToolIcon } from "@/lib/tech-data";

// La lista se repite tres veces para que la cinta nunca se vea vacía en pantallas anchas.
const loop = [...tools, ...tools, ...tools];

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

export function TechSection() {
  const t = useCopy();
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  // Cinta que avanza sola: la herramienta que pasa por el centro se enciende. Se frena al pasar el mouse
  // y cuando la sección no está en pantalla. Con "reducir movimiento" queda quieta y en varias filas.
  // El hover de cada herramienta (bloque negro con texto blanco) es solo CSS.
  useEffect(() => {
    const view = viewRef.current;
    const track = trackRef.current;
    if (!view || !track) return;
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      view.classList.add("is-static");
      return;
    }
    const chips = Array.from(track.children) as HTMLElement[];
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
      track.style.transform = `translate3d(${-offset}px,0,0)`;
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
        chips[best]?.classList.add("is-active");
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
    const enter = () => {
      paused = true;
    };
    const leave = () => {
      paused = false;
    };
    view.addEventListener("pointerenter", enter);
    view.addEventListener("pointerleave", leave);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      view.removeEventListener("pointerenter", enter);
      view.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section className="tech-band" aria-labelledby="tech-title">
      <div className="tech-pane">
        <div className="tech-inner">
          <SectionLabel number="05">{t.tech.label}</SectionLabel>
          <h2 id="tech-title" className="display-heading tech-title">
            {t.tech.title}
          </h2>
          <p className="sr-only">
            {t.tech.srIntro} {tools.map((tool) => tool.name).join(", ")}.
          </p>
        </div>
        <div className="tech-marquee" ref={viewRef} aria-hidden="true">
          <ul className="tech-track" ref={trackRef}>
            {loop.map((tool, i) => (
              <li className="tech-chip" key={`${tool.name}-${i}`}>
                <ToolMark icon={tool.icon} />
                <span>{tool.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
