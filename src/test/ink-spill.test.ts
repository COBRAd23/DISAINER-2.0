import { afterEach, describe, expect, it } from "vitest";
import { InkEngine, type InkArt } from "@/lib/hero-ink";

type Call = unknown[];
// Con noUncheckedIndexedAccess, c[i] puede ser undefined: se lee con este ayudante.
const num = (c: Call | undefined, i: number) => Number(c?.[i] ?? Number.NaN);

// Contexto de canvas de mentira que anota cada drawImage (sin imagen real).
function recordingContext(width: number, height: number) {
  const calls: Call[] = [];
  const canvas = { width, height };
  const ctx = new Proxy(
    { canvas },
    {
      get: (target, key) => {
        if (key === "drawImage") return (...args: unknown[]) => calls.push(args);
        if (key === "createLinearGradient") return () => ({ addColorStop: () => undefined });
        return key in target ? (target as never)[key] : () => undefined;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}

// Capa de mentira: el motor arma la pieza con derrame en un OffscreenCanvas (o un canvas del documento).
class FakeLayer {
  static made: FakeLayer[] = [];
  calls: Call[] = [];
  private readonly g = recordingContext(0, 0);
  constructor(
    public width: number,
    public height: number,
  ) {
    FakeLayer.made.push(this);
    this.calls = this.g.calls;
  }
  getContext() {
    return this.g.ctx;
  }
}
const globals = globalThis as unknown as Record<string, unknown>;

afterEach(() => {
  delete globals.OffscreenCanvas;
  FakeLayer.made = [];
});

// Mueve el mouse por la tinta y cuenta cuántas veces se dibujó en el canvas principal por cuadro.
function paint(engine: InkEngine, calls: Call[], y0 = 260, dy = 0) {
  let t = 1000;
  const perFrame: number[] = [];
  for (let f = 0; f < 90; f++) {
    t += 16.67;
    if (f < 60) engine.pointer(200 + f * 8, y0 + Math.sin(f / 7) * 60 + f * dy, t);
    const before = calls.length;
    engine.step(t);
    perFrame.push(calls.length - before);
  }
  return perFrame;
}

const art: InkArt = { image: {} as HTMLImageElement, width: 2560, height: 1440 };

describe("derrame de la tinta sobre la sección de abajo", () => {
  it("sin derrame la pieza se dibuja directo y llena el canvas, como siempre", () => {
    globals.OffscreenCanvas = FakeLayer;
    const { ctx, calls } = recordingContext(1000, 600);
    const engine = new InkEngine(ctx, { gridWidth: 90, dyeScale: 2 });
    engine.resize(1000, 600);
    engine.setArt(art, 0);
    paint(engine, calls);
    expect(calls.length).toBeGreaterThan(0);
    expect(FakeLayer.made).toHaveLength(0);
    const last = calls[calls.length - 1];
    expect(last).toHaveLength(5);
    expect(num(last, 2) + num(last, 4)).toBeCloseTo(600, 3);
  });

  it("con derrame arma la pieza en una capa y la dibuja de una sola vez por cuadro", () => {
    globals.OffscreenCanvas = FakeLayer;
    // escenario de 600 px y 100 px de derrame debajo (el canvas mide 700)
    const { ctx, calls } = recordingContext(1000, 700);
    const engine = new InkEngine(ctx, { gridWidth: 90, dyeScale: 2 });
    engine.setSpill(100);
    engine.setFocus({ x: 0.3, y: 0.5 });
    engine.resize(1000, 700);
    engine.setArt(art, 0);
    const perFrame = paint(engine, calls);
    // IMPORTANTE: con "source-in" cada dibujo borra lo que queda fuera de él. Dos pasadas sobre el canvas
    // principal (una para el escenario y otra para el derrame) dejaban el hero sin tinta.
    expect(Math.max(...perFrame)).toBeLessThanOrEqual(1);
    expect(perFrame.some((n) => n === 1)).toBe(true);
    // la capa se arma una sola vez (no en cada cuadro) y tiene el tamaño del canvas
    expect(FakeLayer.made).toHaveLength(1);
    const layer = FakeLayer.made[0];
    expect(layer?.width).toBe(1000);
    expect(layer?.height).toBe(700);
    // el canvas principal recibe esa capa, entera, desde la esquina
    const last = calls[calls.length - 1];
    expect(last?.[0]).toBe(layer);
    expect(num(last, 1)).toBe(0);
    expect(num(last, 2)).toBe(0);
  });

  it("la capa tiene la pieza dentro del escenario y su última fila estirada en el derrame", () => {
    globals.OffscreenCanvas = FakeLayer;
    const { ctx, calls } = recordingContext(1000, 700);
    const engine = new InkEngine(ctx, { gridWidth: 90, dyeScale: 2 });
    engine.setSpill(100);
    engine.setFocus({ x: 0.3, y: 0.5 });
    engine.resize(1000, 700);
    engine.setArt(art, 0);
    paint(engine, calls);
    const [stage, spill, ...rest] = FakeLayer.made[0]?.calls ?? [];
    expect(rest).toHaveLength(0);
    // drawImage(imagen, sx, sy, sw, sh, dx, dy, dw, dh)
    // escenario: la pieza entera (cover de 1000 x 600), de y = 0 a y = 600
    expect(num(stage, 2)).toBe(0);
    expect(num(stage, 3)).toBe(2560);
    expect(num(stage, 4)).toBe(1440);
    expect(num(stage, 6)).toBeCloseTo(0, 3);
    expect(num(stage, 6) + num(stage, 8)).toBeCloseTo(600, 3);
    // derrame: una fila de 1 px de alto (la última visible), estirada de y = 600 a y = 700
    expect(num(spill, 2)).toBe(1439);
    expect(num(spill, 4)).toBe(1);
    expect(num(spill, 6)).toBeCloseTo(600, 3);
    expect(num(spill, 8)).toBeCloseTo(100, 3);
    // mismo ancho y misma posición horizontal que la pieza del escenario
    expect(num(spill, 5)).toBeCloseTo(num(stage, 5), 3);
    expect(num(spill, 7)).toBeCloseTo(num(stage, 7), 3);
  });

  it("al cambiar el tamaño se vuelve a armar la capa", () => {
    globals.OffscreenCanvas = FakeLayer;
    const first = recordingContext(1000, 700);
    const engine = new InkEngine(first.ctx, { gridWidth: 90, dyeScale: 2 });
    engine.setSpill(100);
    engine.resize(1000, 700);
    engine.setArt(art, 0);
    paint(engine, first.calls);
    expect(FakeLayer.made).toHaveLength(1);
    (first.ctx.canvas as { width: number; height: number }).width = 1200;
    (first.ctx.canvas as { width: number; height: number }).height = 840;
    engine.setSpill(120);
    engine.resize(1200, 840);
    paint(engine, first.calls);
    expect(FakeLayer.made).toHaveLength(2);
    expect(FakeLayer.made[1]?.width).toBe(1200);
  });

  it("la tinta puede bajar por el derrame sin que el motor se rompa", () => {
    globals.OffscreenCanvas = FakeLayer;
    const { ctx } = recordingContext(1000, 700);
    const engine = new InkEngine(ctx, { gridWidth: 90, dyeScale: 2 });
    engine.setSpill(100);
    engine.resize(1000, 700);
    engine.setArt(art, 0);
    let t = 1000;
    for (let f = 0; f < 120; f++) {
      t += 16.67;
      // el mouse cruza el borde del escenario (y = 600) hacia el derrame
      if (f < 60) engine.pointer(500, 540 + f * 2.2, t);
      expect(() => engine.step(t)).not.toThrow();
    }
    expect(engine.isAlive).toBe(true);
  });

  it("con empuje la tinta baja; sin empuje se queda donde estaba", () => {
    // modo trazado: el motor entrega el contorno como texto, de ahí se saca la altura media de la tinta
    const meanY = (drift: number) => {
      const { ctx } = recordingContext(1200, 700);
      const engine = new InkEngine(ctx, { gridWidth: 90, dyeScale: 2 });
      let last: string | null = null;
      engine.setPathSink((d) => (last = d));
      engine.resize(1200, 700);
      let t = 1000;
      for (let f = 0; f < 70; f++) {
        t += 16.67;
        engine.pointer(300 + f * 8, 250 + Math.sin(f / 8) * 50, t);
        engine.step(t);
      }
      engine.setDrift(drift);
      for (let f = 0; f < 40; f++) {
        t += 16.67;
        engine.step(t);
      }
      const nums = ((last as string | null) ?? "").match(/-?\d+\.\d/g)?.map(Number) ?? [];
      const ys = nums.filter((_, i) => i % 2 === 1);
      return ys.reduce((a, b) => a + b, 0) / Math.max(1, ys.length);
    };
    const still = meanY(0);
    const pushed = meanY(300);
    expect(still).toBeGreaterThan(0);
    // 300 px/s durante unos 0,7 s: baja bastante más que sin empuje
    expect(pushed - still).toBeGreaterThan(60);
    // hacia arriba, al revés
    expect(meanY(-300) - still).toBeLessThan(-30);
  });

  // Altura máxima (y) de la tinta, leída del contorno que entrega el modo trazado
  function lowestInk(spill: number, drag: (engine: InkEngine, f: number, t: number) => void) {
    const { ctx } = recordingContext(1000, 700);
    const engine = new InkEngine(ctx, { gridWidth: 90, dyeScale: 2 });
    let path: string | null = null;
    engine.setPathSink((d) => (path = d));
    engine.setSpill(spill);
    engine.resize(1000, 700);
    let t = 1000;
    let lowest = 0;
    let withInk = 0;
    for (let f = 0; f < 200; f++) {
      t += 16.67;
      drag(engine, f, t);
      engine.step(t);
      const found = path as string | null;
      if (found) {
        withInk++;
        const nums = found.match(/-?\d+\.\d/g)?.map(Number) ?? [];
        for (const y of nums.filter((_, i) => i % 2 === 1)) lowest = Math.max(lowest, y);
      }
    }
    return { lowest, withInk };
  }

  it("la tinta nunca llega al final del canvas: termina antes, con margen, por rápido que se la arrastre", () => {
    // el mouse baja en diagonal hasta pegarse al borde de abajo (y = 700) y se queda ahí
    const dragToBottom = (engine: InkEngine, f: number, t: number) => {
      if (f < 120) {
        const u = Math.min(1, f / 60);
        engine.pointer(300 + u * 350, 380 + u * 312, t);
      }
    };
    const withZone = lowestInk(300, dragToBottom);
    const without = lowestInk(0, dragToBottom);
    // sin derrame (sin zona de apagado) la tinta llega hasta el borde: esa es la forma que se cortaba recta
    expect(without.lowest).toBeGreaterThan(690);
    // con derrame, queda un margen limpio antes del borde
    expect(withZone.withInk).toBeGreaterThan(20);
    expect(withZone.lowest).toBeLessThan(680);
  });

  it("el empuje del scroll tampoco la lleva hasta el borde", () => {
    const dragThenPush = (engine: InkEngine, f: number, t: number) => {
      if (f < 60) engine.pointer(300 + f * 6, 300 + f * 4, t);
      engine.setDrift(f < 60 ? 0 : 160 * 0.5 ** (((f - 60) * 16.67) / 600));
    };
    expect(lowestInk(300, dragThenPush).lowest).toBeLessThan(680);
  });

  it("en la zona del final del canvas no nace tinta nueva", () => {
    const hold = (engine: InkEngine, f: number, t: number) => {
      if (f < 120) engine.pointer(300 + (f % 2) * 40 + f, 696, t);
    };
    expect(lowestInk(300, hold).withInk).toBe(0);
    // con el mismo movimiento pero sin derrame sí hay tinta (la prueba no es vacía)
    expect(lowestInk(0, hold).withInk).toBeGreaterThan(20);
  });
});
