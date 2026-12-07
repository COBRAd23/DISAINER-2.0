import { describe, expect, it } from "vitest";
import {
  LiquidSurface,
  liquidPath,
  loaderTarget,
  loaderTiming,
  stepProgress,
} from "@/lib/loader-progress";

describe("cuentas de la pantalla de carga", () => {
  it("el objetivo es lo cargado, avanza un poco solo mientras espera y se llena al pasar el tiempo máximo", () => {
    expect(loaderTarget(0.5, 100)).toBe(0.5);
    expect(loaderTarget(0, 3000)).toBeGreaterThan(0);
    expect(loaderTarget(0, 3000)).toBeLessThanOrEqual(loaderTiming.creepTo);
    expect(loaderTarget(0, loaderTiming.maxWaitMs)).toBe(1);
  });

  it("aunque todo cargue de una, el logo tarda al menos minFillMs en llenarse y nunca retrocede", () => {
    let shown = 0;
    let t = 0;
    while (shown < 1 && t < 10000) {
      const next = stepProgress(shown, 1, 16);
      expect(next).toBeGreaterThanOrEqual(shown);
      shown = next;
      t += 16;
    }
    expect(t).toBeGreaterThanOrEqual(loaderTiming.minFillMs - 16);
    expect(stepProgress(0.6, 0.2, 16)).toBe(0.6);
  });
});

describe("el líquido en el jarro", () => {
  it("con el chorro la superficie se mueve, sin pasarse de un límite, y el nivel medio no cambia", () => {
    const surface = new LiquidSurface();
    let moved = 0;
    for (let i = 0; i < 200; i++) {
      surface.step(16, 1);
      let sum = 0;
      for (let c = 0; c < surface.columns; c++) {
        const y = surface.y[c] ?? 0;
        expect(Math.abs(y)).toBeLessThanOrEqual(0.08 + 1e-6);
        moved = Math.max(moved, Math.abs(y));
        sum += y;
      }
      expect(Math.abs(sum / surface.columns)).toBeLessThan(1e-4);
    }
    expect(moved).toBeGreaterThan(0.005);
  });

  it("sin chorro, la superficie se calma sola", () => {
    const surface = new LiquidSurface();
    for (let i = 0; i < 120; i++) surface.step(16, 1);
    for (let i = 0; i < 400; i++) surface.step(16, 0);
    for (let c = 0; c < surface.columns; c++) expect(Math.abs(surface.offset(c))).toBeLessThan(0.004);
  });

  it("el líquido: nada vacío, a la altura justa a mitad y todo el logo lleno", () => {
    const surface = new LiquidSurface();
    expect(liquidPath(800, 200, 0, surface)).toBe("");
    expect(liquidPath(800, 200, 1, surface)).toBe("M-2 -2H802V202H-2Z");
    const half = liquidPath(800, 200, 0.5, surface);
    const ys = [...half.matchAll(/L[-\d.]+ ([-\d.]+)/g)].map((m) => Number(m[1])).slice(0, -1);
    expect(ys.length).toBe(surface.columns);
    for (const y of ys) expect(Math.abs(y - 100)).toBeLessThan(1);
  });
});
