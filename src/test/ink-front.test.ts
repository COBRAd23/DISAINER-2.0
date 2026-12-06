import { describe, expect, it } from "vitest";
import { bandPath, clipValue, radialFrontPath } from "@/lib/ink-front";

// Mini rasterizador sin dependencias: convierte el trazado (M, Q, L, Z) en un polígono
// y mide qué parte de un rectángulo queda cubierta (regla par-impar, como clip-path).
function toPolygons(d: string): [number, number][][] {
  const tokens = d.match(/[MQLZ]|-?\d+(?:\.\d+)?/g) ?? [];
  const polys: [number, number][][] = [];
  let pts: [number, number][] = [];
  let i = 0;
  let cur: [number, number] = [0, 0];
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === "M") {
      if (pts.length) polys.push(pts);
      pts = [];
      cur = [num(), num()];
      pts.push(cur);
    } else if (cmd === "L") {
      cur = [num(), num()];
      pts.push(cur);
    } else if (cmd === "Q") {
      const c: [number, number] = [num(), num()];
      const e: [number, number] = [num(), num()];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const u = 1 - t;
        pts.push([
          u * u * cur[0] + 2 * u * t * c[0] + t * t * e[0],
          u * u * cur[1] + 2 * u * t * c[1] + t * t * e[1],
        ]);
      }
      cur = e;
    }
  }
  if (pts.length) polys.push(pts);
  return polys;
}

function inside(polys: [number, number][][], x: number, y: number) {
  let on = false;
  for (const poly of polys) {
    for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
      const p = poly[a];
      const q = poly[b];
      if (!p || !q) continue;
      if (p[1] > y !== q[1] > y && x < ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + p[0])
        on = !on;
    }
  }
  return on;
}

function coverage(width: number, height: number, d: string, step = 4) {
  const poly = toPolygons(d);
  let hit = 0;
  let total = 0;
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      total++;
      if (inside(poly, x, y)) hit++;
    }
  }
  return { ratio: hit / total, at: (x: number, y: number) => inside(poly, x, y) };
}

describe("banda de tinta en una fila", () => {
  const W = 1200;
  const H = 80;
  it("arranca vacía y termina cubriendo todo", () => {
    expect(clipValue(bandPath(W, H, 1, 0), 1)).toBe("none");
    for (const seed of [1, 2.3, 7.7, 11.1]) {
      const c = coverage(W, H, bandPath(W, H, 0.999, 0, { seed }));
      expect(c.ratio).toBeGreaterThan(0.995);
    }
    expect(coverage(W, H, bandPath(W, H, 0.001, 0)).ratio).toBeLessThan(0.01);
  });
  it("la cabeza avanza redonda: el centro va más adelante que las paredes", () => {
    const c = coverage(W, H, bandPath(W, H, 0.5, 0, { seed: 3 }));
    expect(c.at(4, 40)).toBe(true);
    expect(c.at(W - 5, 40)).toBe(false);
    expect(c.ratio).toBeGreaterThan(0.3);
    expect(c.ratio).toBeLessThan(0.8);
  });
  it("también puede entrar por la derecha", () => {
    const c = coverage(W, H, bandPath(W, H, 0.5, 0, { seed: 3, dir: "rtl" }));
    expect(c.at(W - 5, 40)).toBe(true);
    expect(c.at(4, 40)).toBe(false);
  });
  it("al irse, la cola se afina: primero se liberan las paredes y queda un hilo en el centro", () => {
    const c = coverage(W, H, bandPath(W, H, 1, 0.45, { seed: 3 }), 2);
    // a la altura de las paredes la tinta ya se retiró más que en el centro
    let wall = 0;
    let mid = 0;
    for (let x = 0; x < W; x += 2) {
      if (!c.at(x, 3)) wall++;
      if (!c.at(x, 40)) mid++;
    }
    expect(wall).toBeGreaterThan(mid);
    expect(c.at(W - 5, 40)).toBe(true);
  });
  it("al final no queda casi nada", () => {
    expect(coverage(W, H, bandPath(W, H, 1, 0.995, { seed: 3 })).ratio).toBeLessThan(0.02);
    expect(clipValue(bandPath(W, H, 1, 1), 0)).toBe("inset(0 100% 0 0)");
  });
  it("la tinta presente nunca crece mientras se va (tail sube)", () => {
    let last = 1;
    for (let s = 0.02; s <= 0.98; s += 0.04) {
      const r = coverage(W, H, bandPath(W, H, 1, s, { seed: 5 })).ratio;
      expect(r).toBeLessThanOrEqual(last + 0.01);
      last = r;
    }
  });
});

describe("mancha que se esparce desde el botón del menú", () => {
  const W = 800;
  const H = 450;
  const cx = 740;
  const cy = 36;
  const cover = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  it("empieza chica cerca del botón", () => {
    const c = coverage(W, H, radialFrontPath(cx, cy, cover, 0.05, 7));
    expect(c.ratio).toBeLessThan(0.05);
    expect(c.at(100, 300)).toBe(false);
  });
  it("al final cubre toda la pantalla, incluidas las cuatro esquinas", () => {
    expect(clipValue(radialFrontPath(cx, cy, cover, 1, 7), 1)).toBe("none");
    for (const seed of [1, 7.3, 11.9, 21]) {
      const c = coverage(W, H, radialFrontPath(cx, cy, cover, 0.97, seed));
      expect(c.ratio).toBeGreaterThan(0.995);
      for (const [x, y] of [
        [2, 2],
        [W - 3, 2],
        [2, H - 3],
        [W - 3, H - 3],
      ] as const) {
        expect(c.at(x, y)).toBe(true);
      }
    }
  });
});
