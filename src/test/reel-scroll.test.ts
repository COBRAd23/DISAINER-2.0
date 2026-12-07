import { describe, expect, it } from "vitest";
import { reelFrame, reelProgress, reelScroll, sceneSize, subte } from "@/lib/reel-scroll";

const screenOnView = (p: number, w: number, h: number) => {
  const f = reelFrame(p, w, h);
  return {
    w: (subte.screen.w / subte.width) * f.scene.w * f.scale,
    h: (subte.screen.h / subte.height) * f.scene.h * f.scale,
    f,
  };
};

describe("cuentas del reel en el subte", () => {
  it("el progreso va de 0 (la sección toca arriba) a 1 (termina el tramo fijo)", () => {
    expect(reelProgress(300, 2600, 1000)).toBe(0);
    expect(reelProgress(0, 2600, 1000)).toBe(0);
    expect(reelProgress(-800, 2600, 1000)).toBeCloseTo(0.5);
    expect(reelProgress(-1600, 2600, 1000)).toBe(1);
    expect(reelProgress(-5000, 2600, 1000)).toBe(1);
  });

  it("la foto siempre cubre la pantalla", () => {
    for (const [w, h] of [
      [1920, 1080],
      [390, 844],
      [2560, 1080],
    ]) {
      const s = sceneSize(w, h);
      expect(s.w).toBeGreaterThanOrEqual(w);
      expect(s.h).toBeGreaterThanOrEqual(h - 0.001);
    }
  });

  it("al principio el cartel tapa toda la pantalla y está centrado", () => {
    for (const [w, h] of [
      [1920, 1080],
      [390, 844],
      [1280, 1024],
    ]) {
      const s = screenOnView(0, w, h);
      expect(s.w).toBeGreaterThanOrEqual(w - 0.5);
      expect(s.h).toBeGreaterThanOrEqual(h - 0.5);
    }
  });

  it("al final se ve el subte: en compu, la foto entera a su tamaño; en celu, el cartel entra a lo ancho", () => {
    const desk = screenOnView(1, 1920, 1080);
    expect(desk.f.scale).toBeCloseTo(1);
    expect(desk.f.x).toBeCloseTo(0);
    expect(desk.f.y).toBeCloseTo(0);
    const phone = screenOnView(1, 390, 844);
    expect(phone.w).toBeLessThanOrEqual(390 * reelScroll.fitWidth + 0.5);
  });

  it("mientras se baja, la cámara solo se aleja (nunca vuelve a acercarse)", () => {
    let last = Infinity;
    for (let p = 0; p <= 1.0001; p += 0.02) {
      const { scale } = reelFrame(p, 1440, 900);
      expect(scale).toBeLessThanOrEqual(last + 1e-9);
      last = scale;
    }
    // pasado el alejamiento, queda quieto
    expect(reelFrame(reelScroll.zoomEnd, 1440, 900).scale).toBeCloseTo(reelFrame(1, 1440, 900).scale);
  });
});
