import { useRef } from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Motor de mentira: cada cuadro entrega un trazado fijo, así se prueba solo el cableado del hook.
const created: { resized: [number, number][]; pointers: [number, number][] }[] = [];
vi.mock("@/lib/hero-ink", () => ({
  InkEngine: class {
    sink: ((d: string | null) => void) | null = null;
    record = { resized: [] as [number, number][], pointers: [] as [number, number][] };
    constructor() {
      created.push(this.record);
    }
    setPathSink(fn: (d: string | null) => void) {
      this.sink = fn;
    }
    resize(w: number, h: number) {
      this.record.resized.push([w, h]);
    }
    pointer(x: number, y: number) {
      this.record.pointers.push([x, y]);
    }
    step() {
      this.sink?.("M0 0Z");
      return false;
    }
  },
}));

import { useInkReveal } from "@/lib/use-ink-reveal";

// jsdom descarta los clip-path con path(): se usa un estilo simple para poder leer qué se escribe.
const styleStub = { clipPath: "" };

function Probe() {
  const ref = useRef<HTMLDivElement>(null);
  useInkReveal(ref, {});
  return (
    <div
      ref={(el) => {
        ref.current = el;
        if (el) {
          Object.defineProperty(el, "style", { value: styleStub, configurable: true });
          Object.defineProperty(el, "clientWidth", { value: 1000, configurable: true });
          Object.defineProperty(el, "clientHeight", { value: 400, configurable: true });
          el.getBoundingClientRect = () =>
            ({
              left: 100,
              top: 200,
              right: 1100,
              bottom: 600,
              width: 1000,
              height: 400,
            }) as DOMRect;
        }
      }}
    />
  );
}

function media(matches: { hover: boolean; reduce: boolean }) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("reduce") ? matches.reduce : matches.hover,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
}

function move(x: number, y: number, pointerType = "mouse") {
  const event = new Event("pointermove");
  Object.defineProperty(event, "pointerType", { value: pointerType });
  Object.defineProperty(event, "clientX", { value: x });
  Object.defineProperty(event, "clientY", { value: y });
  act(() => {
    window.dispatchEvent(event);
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as never);
  created.length = 0;
  styleStub.clipPath = "";
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useInkReveal", () => {
  it("no crea el motor hasta que el mouse entra en la capa, y entonces recorta con el trazado", () => {
    media({ hover: true, reduce: false });
    render(<Probe />);
    move(50, 50); // afuera de la capa
    expect(created.length).toBe(0);
    move(300, 350); // adentro
    expect(created.length).toBe(1);
    expect(created[0]?.resized).toEqual([[1000, 400]]);
    expect(created[0]?.pointers).toEqual([[200, 150]]); // relativo a la capa
    act(() => {
      vi.advanceTimersByTime(40);
    });
    expect(styleStub.clipPath).toBe("path(evenodd, 'M0 0Z')");
  });

  it("no hace nada con pantallas táctiles, con el dedo ni con reducir movimiento", () => {
    media({ hover: false, reduce: false });
    render(<Probe />);
    move(300, 350);
    expect(created.length).toBe(0);
    cleanup();
    media({ hover: true, reduce: true });
    render(<Probe />);
    move(300, 350);
    expect(created.length).toBe(0);
    cleanup();
    media({ hover: true, reduce: false });
    render(<Probe />);
    move(300, 350, "touch");
    expect(created.length).toBe(0);
  });

  it("al desmontar, deja la capa sin recorte", () => {
    media({ hover: true, reduce: false });
    const { unmount } = render(<Probe />);
    move(300, 350);
    act(() => {
      vi.advanceTimersByTime(40);
    });
    unmount();
    expect(styleStub.clipPath).toBe("");
  });
});
