import { useEffect, useRef } from "react";
import { approach } from "@/lib/ink-bubble";

export type ProcessStep = { name: string; description: string };

/**
 * Cuánto recorrió la tinta (0 a 1) según dónde está la sección en la pantalla: arranca cuando la parte
 * de arriba del camino llega al 80% de la pantalla y termina cuando sube hasta el 35%.
 */
export function pathProgress(top: number, viewHeight: number) {
  const start = viewHeight * 0.8;
  const end = viewHeight * 0.35;
  return Math.min(1, Math.max(0, (start - top) / (start - end)));
}

/**
 * Los pasos del proceso, unidos por un camino que la tinta recorre con el scroll, como líquido por un
 * caño. Cada paso que alcanza se "enciende" (número y título pasan de gris a negro) y, al llegar al
 * último, cae una gota. En compu el camino va arriba, de izquierda a derecha; en celular, por el
 * costado, de arriba abajo. Con "reducir movimiento" se ve todo recorrido.
 */
export function ProcessPath({ steps }: { steps: ProcessStep[] }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(".process-step"));
    const vertical = window.matchMedia("(max-width: 760px)");
    root.classList.add("is-armed");

    let shown = 0;
    let target = 0;
    let raf = 0;
    let last = performance.now();
    const measure = () => {
      target = pathProgress(root.getBoundingClientRect().top, window.innerHeight);
    };
    const paint = () => {
      root.style.setProperty("--ink-p", shown.toFixed(4));
      // Un paso se enciende cuando la cabeza de la tinta llega a su comienzo
      const size = vertical.matches ? root.clientHeight : root.clientWidth;
      const head = shown * size;
      items.forEach((item) => {
        const startAt = vertical.matches ? item.offsetTop : item.offsetLeft;
        item.classList.toggle("is-lit", head >= startAt + 4);
      });
      root.classList.toggle("is-full", shown > 0.995);
      root.classList.toggle("is-flowing", Math.abs(target - shown) > 0.002);
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(now - last, 64);
      last = now;
      shown = approach(shown, target, dt, 160);
      if (Math.abs(target - shown) < 0.0005) shown = target;
      paint();
      if (shown !== target) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      measure();
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    vertical.addEventListener?.("change", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      vertical.removeEventListener?.("change", wake);
      root.classList.remove("is-armed", "is-full", "is-flowing");
      root.style.removeProperty("--ink-p");
    };
  }, []);

  return (
    <div className="process-path" ref={rootRef}>
      <span className="process-ink" aria-hidden="true">
        <span className="process-head" />
        <span className="process-drop" />
      </span>
      <div className="process-grid">
        {steps.map((step, i) => (
          <div className="process-step" key={step.name}>
            <span>0{i + 1}</span>
            <h3>{step.name}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
