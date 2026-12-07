import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroStage } from "@/components/site/hero";
import { InkEngine } from "@/lib/hero-ink";
import { heroScroll } from "@/lib/hero-scroll";

// Posición de la pantalla simulada: cuánto se scrolleó (px). El hero mide 800 y la pantalla 1000.
let scrollY = 0;
const original = { ...heroScroll };
const VIEWPORT = 1000;

function fakeCtx() {
  const target: Record<string, unknown> = {
    canvas: { width: 300, height: 150 },
    createRadialGradient: () => ({ addColorStop: () => {} }),
    createLinearGradient: () => ({ addColorStop: () => {} }),
    getImageData: (_x: number, _y: number, w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4),
    }),
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  };
  return new Proxy(target, {
    get: (t, k) => (k in t ? t[k as string] : () => {}),
    set: (t, k, v) => ((t[k as string] = v), true),
  });
}

beforeEach(() => {
  scrollY = 0;
  heroScroll.lingerMs = 150;
  heroScroll.fadeMs = 120;
  // Igual que en el entorno de pruebas del proyecto: sin PointerEvent
  vi.stubGlobal("PointerEvent", undefined);
  vi.stubGlobal("matchMedia", (q: string) => ({
    matches: false,
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
        cb([{ isIntersecting: true }]);
      }
      observe() {}
      disconnect() {}
    },
  );
  Object.defineProperty(window, "innerHeight", { value: VIEWPORT, configurable: true });
  // El escenario mide 1600 x 800 y arranca arriba de todo; el canvas es más alto (derrame de 400 px).
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
    const isCanvas = this.classList.contains("hero-canvas");
    const height = isCanvas ? 1200 : 800;
    return {
      left: 0,
      top: -scrollY,
      right: 1600,
      bottom: height - scrollY,
      width: 1600,
      height,
    } as DOMRect;
  };
  HTMLCanvasElement.prototype.getContext = (() => fakeCtx()) as never;
});
afterEach(() => {
  Object.assign(heroScroll, original);
  cleanup();
  vi.restoreAllMocks();
});

async function scrollTo(y: number) {
  scrollY = y;
  await act(async () => {
    window.dispatchEvent(new Event("scroll"));
    await new Promise((r) => setTimeout(r, 40));
  });
}

// jsdom no trae PointerEvent: se arma un evento común con los datos que lee el hero.
function pointerMove(x: number, y: number) {
  const event = new Event("pointermove");
  Object.defineProperties(event, {
    clientX: { value: x },
    clientY: { value: y },
    pointerType: { value: "mouse" },
  });
  return event;
}

async function moveMouse(x: number, y: number) {
  await act(async () => {
    window.dispatchEvent(pointerMove(x, y));
    await new Promise((r) => setTimeout(r, 10));
  });
}

describe("el efecto del hero según el scroll", () => {
  it("arriba de todo está activo: el mouse hace tinta, también en la franja de derrame", async () => {
    const pointer = vi.spyOn(InkEngine.prototype, "pointer");
    const { container } = render(<HeroStage />);
    const canvas = container.querySelector("canvas") as HTMLCanvasElement;
    expect(canvas.classList.contains("is-idle")).toBe(false);
    await moveMouse(300, 300);
    expect(pointer).toHaveBeenCalledTimes(1);
    // y = 900 está por debajo del hero (800) pero dentro del canvas (1200): sigue la tinta
    await moveMouse(400, 900);
    expect(pointer).toHaveBeenCalledTimes(2);
  });

  it("al bajar un poco sigue activo (la tinta pasa a la sección siguiente)", async () => {
    const pointer = vi.spyOn(InkEngine.prototype, "pointer");
    const { container } = render(<HeroStage />);
    const canvas = container.querySelector("canvas") as HTMLCanvasElement;
    // el borde de abajo del hero queda en 800 - 250 = 550 (más del 50 % de la pantalla)
    await scrollTo(250);
    expect(canvas.classList.contains("is-idle")).toBe(false);
    await moveMouse(500, 700);
    expect(pointer).toHaveBeenCalled();
  });

  it("al seguir bajando se apaga el hover, pero la tinta que ya está sigue un rato y después se desvanece", async () => {
    const clear = vi.spyOn(InkEngine.prototype, "clear");
    const pointer = vi.spyOn(InkEngine.prototype, "pointer");
    const { container } = render(<HeroStage />);
    const canvas = container.querySelector("canvas") as HTMLCanvasElement;
    clear.mockClear();
    // el borde de abajo del hero queda en 800 - 400 = 400 (menos del 50 % de la pantalla)
    await scrollTo(400);
    // sin tinta nueva...
    pointer.mockClear();
    await moveMouse(500, 300);
    expect(pointer).not.toHaveBeenCalled();
    // ...pero la que había no desaparece de golpe: todavía se ve y no se limpió
    expect(canvas.classList.contains("is-idle")).toBe(false);
    expect(clear).not.toHaveBeenCalled();
    // pasado el tiempo de permanencia empieza a desvanecerse
    await act(async () => {
      await new Promise((r) => setTimeout(r, heroScroll.lingerMs + 30));
    });
    expect(canvas.classList.contains("is-idle")).toBe(true);
    expect(canvas.style.transitionDuration).toBe(`${heroScroll.fadeMs}ms`);
    expect(clear).not.toHaveBeenCalled();
    // y al terminar de desvanecerse, se limpia
    await act(async () => {
      await new Promise((r) => setTimeout(r, heroScroll.fadeMs + 120));
    });
    expect(clear).toHaveBeenCalled();
  });

  it("si se vuelve al hero antes de que se desvanezca, no se desvanece", async () => {
    const clear = vi.spyOn(InkEngine.prototype, "clear");
    const { container } = render(<HeroStage />);
    const canvas = container.querySelector("canvas") as HTMLCanvasElement;
    clear.mockClear();
    await scrollTo(400);
    await scrollTo(100);
    await act(async () => {
      await new Promise((r) => setTimeout(r, heroScroll.lingerMs + heroScroll.fadeMs + 200));
    });
    expect(canvas.classList.contains("is-idle")).toBe(false);
    expect(clear).not.toHaveBeenCalled();
  });

  it("al volver al hero se reactiva, con un margen para que no titile en el límite", async () => {
    const pointer = vi.spyOn(InkEngine.prototype, "pointer");
    render(<HeroStage />);
    await scrollTo(400);
    // un poco más arriba, pero sin llegar al margen de reactivación (62 %): el hover sigue apagado
    await scrollTo(270);
    pointer.mockClear();
    await moveMouse(300, 300);
    expect(pointer).not.toHaveBeenCalled();
    // al volver bien al hero se reactiva
    await scrollTo(100);
    await moveMouse(300, 300);
    expect(pointer).toHaveBeenCalledTimes(1);
  });

  it("al bajar con el scroll, la tinta que hay baja con él (se espacia hacia abajo)", async () => {
    const drift = vi.spyOn(InkEngine.prototype, "setDrift");
    render(<HeroStage />);
    for (let i = 0; i < 12; i++) await moveMouse(300 + i * 30, 300 + i * 4);
    drift.mockClear();
    await scrollTo(80);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 60));
    });
    const sent = drift.mock.calls.map((c) => c[0]);
    expect(sent.length).toBeGreaterThan(0);
    expect(Math.max(...sent)).toBeGreaterThan(50);
    // y va frenando solo
    await act(async () => {
      await new Promise((r) => setTimeout(r, 1500));
    });
    expect(drift.mock.calls[drift.mock.calls.length - 1]?.[0] ?? 0).toBeLessThan(Math.max(...sent));
  });

  it("no deja escuchas colgadas al salir", async () => {
    const remove = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<HeroStage />);
    unmount();
    const removed = remove.mock.calls.map((c) => c[0]);
    expect(removed).toContain("scroll");
    expect(removed).toContain("pointermove");
  });
});
