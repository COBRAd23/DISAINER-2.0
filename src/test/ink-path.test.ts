import { describe, expect, it } from "vitest";
import { InkEngine } from "@/lib/hero-ink";

// Contexto de canvas de mentira: en modo trazado el motor no dibuja, solo necesita un canvas con tamaño.
function stubContext() {
  const canvas = { width: 100, height: 100 };
  return new Proxy(
    { canvas },
    { get: (target, key) => (key in target ? (target as never)[key] : () => undefined) },
  ) as unknown as CanvasRenderingContext2D;
}

describe("motor de tinta en modo trazado (lo usa el menú)", () => {
  it("entrega el contorno como trazado SVG mientras se mueve el mouse y deja de entregarlo al irse la tinta", () => {
    const engine = new InkEngine(stubContext(), { gridWidth: 90, dyeScale: 2 });
    const received: (string | null)[] = [];
    engine.setPathSink((d) => received.push(d));
    engine.resize(1200, 600);
    let t = 1000;
    for (let f = 0; f < 150; f++) {
      t += 16.67;
      if (f < 80) engine.pointer(200 + f * 10, 300 + Math.sin(f / 9) * 120, t);
      engine.step(t);
    }
    const withInk = received.filter((d): d is string => d !== null);
    expect(withInk.length).toBeGreaterThan(20);
    const last = withInk[withInk.length - 1] ?? "";
    expect(last.startsWith("M")).toBe(true);
    expect(last).toContain("Q");
    expect(last.endsWith("Z")).toBe(true);
    // las coordenadas están en px de CSS del escenario (no se escalan)
    const nums = (last.match(/-?\d+\.\d/g) ?? []).map(Number);
    expect(Math.max(...nums)).toBeLessThan(1500);
    expect(Math.min(...nums)).toBeGreaterThan(-300);

    // sin mover el mouse, la tinta se retira sola y el motor avisa que ya no hay nada
    for (let f = 0; f < 60 * 8; f++) {
      t += 16.67;
      engine.step(t);
    }
    expect(received[received.length - 1]).toBeNull();
    expect(engine.isAlive).toBe(false);
  });

  it("al limpiar avisa que no hay tinta", () => {
    const engine = new InkEngine(stubContext());
    let last: string | null = "x";
    engine.setPathSink((d) => {
      last = d;
    });
    engine.resize(800, 400);
    engine.clear();
    expect(last).toBeNull();
  });
});
