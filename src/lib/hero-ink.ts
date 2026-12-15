// Motor de la "tinta" del hero.
//
// Cómo funciona:
//  1) Un líquido espeso (simulación de fluido) lleva la tinta: el mouse lo empuja y le suelta tinta.
//  2) La tinta recién soltada se ensancha un poco y, pasado un rato, se va comiendo desde los bordes
//     hacia adentro a velocidad pareja, hasta desaparecer. Por eso la mancha tiene la punta fina donde
//     está el mouse, el cuerpo más ancho atrás, y se retira prolija en vez de apagarse de golpe.
//  3) El contorno se dibuja como una curva vectorial (no como píxeles), así queda filoso y liso a
//     cualquier resolución.
// No toca el DOM: recibe el canvas ya creado, así se puede probar fuera del navegador.

export type InkArt = { image: CanvasImageSource; width: number; height: number };
export type Focus = { x: number; y: number };

export type InkConfig = {
  /** Celdas del fluido a lo ancho: más = más detalle y más pesado. */
  gridWidth: number;
  /** Detalle de la tinta respecto del fluido (1 a 3). */
  dyeScale: number;
  /** Margen (fracción del ancho) fuera de pantalla donde la tinta también vive. */
  pad: number;
  /** Tamaño de la zona que empuja el mouse (fracción del ancho). */
  radius: number;
  /** Tamaño inicial de la tinta que suelta el mouse (fracción del ancho). */
  inkRadius: number;
  /** Cuánto empuja el mouse al líquido. */
  push: number;
  /** Cuánta tinta suelta el mouse. */
  emit: number;
  /** Espesor: cuánto se frena el flujo por cuadro (cerca de 1 = fluye mucho, más bajo = espeso). */
  viscosity: number;
  /** Cuánto se "pega" el líquido consigo mismo (0 a 0.25). */
  smooth: number;
  /** Alcance del empuje: pocas vueltas = flujo más local y blando. */
  iterations: number;
  /** Cuánto se ensancha la tinta nueva (fracción del ancho por segundo) y durante cuántos ms. */
  grow: number;
  growMs: number;
  /** La tinta empieza a retirarse después de holdMs; llega a su velocidad máxima en rampMs. */
  holdMs: number;
  rampMs: number;
  /** Velocidad a la que se retira el borde (fracción del ancho por segundo). */
  shrink: number;
  /** Qué tan definida se mantiene la tinta (0 a 0.2). */
  sharpen: number;
  /** Irregularidad del borde: bultos y penínsulas que se mueven despacio (0 = liso). */
  rough: number;
  /** Duración (ms) del cruce entre una pieza y la siguiente. */
  fadeMs: number;
  /** Cada cuántos ms cambia sola la pieza mientras hay tinta. */
  switchMs: number;
};

export const defaultInkConfig: InkConfig = {
  gridWidth: 130,
  dyeScale: 2,
  pad: 0.12,
  radius: 0.065,
  inkRadius: 0.04,
  push: 0.3,
  emit: 0.9,
  viscosity: 0.94,
  smooth: 0.1,
  iterations: 10,
  grow: 0.035,
  growMs: 900,
  holdMs: 1500,
  rampMs: 500,
  shrink: 0.06,
  sharpen: 0.03,
  rough: 0.22,
  fadeMs: 600,
  switchMs: 6000,
};

/** Igual que object-fit: cover con object-position: calcula dónde dibujar una imagen. */
export function coverRect(srcW: number, srcH: number, dstW: number, dstH: number, focus: Focus) {
  const scale = Math.max(dstW / srcW, dstH / srcH);
  const dw = srcW * scale;
  const dh = srcH * scale;
  return { dx: (dstW - dw) * focus.x, dy: (dstH - dh) * focus.y, dw, dh };
}

const CUT = 0.5;

export class InkEngine {
  private cfg: InkConfig;
  private view: CanvasRenderingContext2D;
  private focus: Focus = { x: 0.5, y: 0.5 };
  /** Altura (px de CSS) que el canvas se extiende por debajo del escenario, sobre la sección siguiente. */
  private spill = 0;
  /** Empuje de toda la tinta (celdas por cuadro, + = hacia abajo). Se usa para que la tinta acompañe al scroll. */
  private drift = 0;
  /** Por fila de la tinta: 0 arriba y hasta 1 al llegar al final del canvas (ver buildZone). */
  private zone = new Float32Array(0);
  /** Piezas ya acomodadas para el derrame (ver artLayer). */
  private layers: {
    art: InkArt;
    w: number;
    h: number;
    spill: number;
    fx: number;
    fy: number;
    canvas: CanvasImageSource & { width: number; height: number };
  }[] = [];
  private cur: InkArt | null = null;
  private prev: InkArt | null = null;
  private fadeStart = 0;

  // Geometría: la pantalla (en px de CSS) y el dominio del fluido, que la rodea con un margen.
  private viewW = 1;
  private viewH = 1;
  private padX = 0;
  private padY = 0;
  private cell = 1;
  private gx = 1;
  private gy = 1;
  private ds = 2;
  private dx = 1;
  private dy = 1;

  // Fluido (velocidad en celdas por cuadro) y tinta (densidad y edad en ms).
  private u = new Float32Array(0);
  private v = new Float32Array(0);
  private u0 = new Float32Array(0);
  private v0 = new Float32Array(0);
  private p = new Float32Array(0);
  private div = new Float32Array(0);
  private dye = new Float32Array(0);
  private dye0 = new Float32Array(0);
  private age = new Float32Array(0);
  private age0 = new Float32Array(0);
  private blur = new Float32Array(0);
  private tmp = new Float32Array(0);
  private noiseA = new Float32Array(0);
  private noiseB = new Float32Array(0);

  // Trazado del contorno
  private adjA = new Int32Array(0);
  private adjB = new Int32Array(0);
  private mark = new Int32Array(0);
  private nodes = new Int32Array(0);
  private nodeCount = 0;
  private frameId = 0;
  private pts = new Float32Array(0);

  // Mouse
  private hasPointer = false;
  private px = 0;
  private py = 0;
  private tx = 0;
  private ty = 0;
  private svx = 0;
  private svy = 0;
  private lastTime = 0;
  private lastMove = -1e9;
  private visible = false;
  // Modo "solo trazado": en vez de dibujar en un canvas, entrega el contorno como texto de trazado SVG.
  private sink: ((d: string | null) => void) | null = null;
  private pathString = "";

  constructor(view: CanvasRenderingContext2D, config: Partial<InkConfig> = {}) {
    this.view = view;
    this.cfg = { ...defaultInkConfig, ...config };
  }

  /**
   * Con un receptor, el motor no dibuja: en cada cuadro entrega el contorno de la tinta como trazado
   * SVG (coordenadas en px de CSS del escenario) o null si no hay tinta. Sirve para recortar elementos
   * del DOM con clip-path, como el menú.
   */
  setPathSink(fn: ((d: string | null) => void) | null) {
    this.sink = fn;
  }

  getConfig(): InkConfig {
    return { ...this.cfg };
  }

  /** Cambia valores en vivo. Si cambia la resolución, hay que llamar a resize() de nuevo. */
  setConfig(partial: Partial<InkConfig>) {
    this.cfg = { ...this.cfg, ...partial };
  }

  /** Avisar cuando cambia el tamaño del escenario (en px de CSS). El canvas ya debe tener su tamaño. */
  resize(viewW: number, viewH: number) {
    const c = this.cfg;
    this.viewW = Math.max(1, viewW);
    this.viewH = Math.max(1, viewH);
    this.padX = c.pad * this.viewW;
    this.padY = c.pad * this.viewW;
    const domW = this.viewW + this.padX * 2;
    const domH = this.viewH + this.padY * 2;
    this.gx = Math.max(24, Math.round(c.gridWidth));
    this.cell = domW / this.gx;
    this.gy = Math.max(12, Math.round(domH / this.cell));
    this.ds = Math.max(1, Math.round(c.dyeScale));
    this.dx = this.gx * this.ds;
    this.dy = this.gy * this.ds;
    const n = (this.gx + 2) * (this.gy + 2);
    this.u = new Float32Array(n);
    this.v = new Float32Array(n);
    this.u0 = new Float32Array(n);
    this.v0 = new Float32Array(n);
    this.p = new Float32Array(n);
    this.div = new Float32Array(n);
    const nd = (this.dx + 2) * (this.dy + 2);
    this.dye = new Float32Array(nd);
    this.dye0 = new Float32Array(nd);
    this.age = new Float32Array(nd);
    this.age0 = new Float32Array(nd);
    this.blur = new Float32Array(nd);
    this.tmp = new Float32Array(nd);
    this.noiseA = this.makeNoise(this.dx + 2, this.dy + 2, 1);
    this.noiseB = this.makeNoise(this.dx + 2, this.dy + 2, 2);
    this.adjA = new Int32Array(nd * 2);
    this.adjB = new Int32Array(nd * 2);
    this.mark = new Int32Array(nd * 2);
    this.nodes = new Int32Array(nd * 2);
    this.pts = new Float32Array(16384);
    this.buildZone();
    this.clear();
  }

  /**
   * Zona de apagado al final del canvas (solo si hay derrame). La tinta que llega ahí ya no crece, se retira
   * enseguida y deja de bajar: así termina con una punta redondeada antes del borde y nunca queda cortada recta.
   */
  // La tinta que entra en la zona de apagado se va absorbiendo: cuanto más abajo, más rápido. Por más que
  // el mouse la arrastre hasta el fondo, se termina antes del borde con una punta redondeada.
  private absorbZone(dt: number) {
    const { dx, dy, dye } = this;
    const sd = dx + 2;
    for (let J = 1; J <= dy; J++) {
      const z = this.zone[J] ?? 0;
      if (z <= 0.001) continue;
      const f = Math.max(0, 1 - 0.2 * z * dt);
      const row = J * sd;
      for (let I = 1; I <= dx; I++) dye[row + I] = (dye[row + I] ?? 0) * f;
    }
  }

  private buildZone() {
    const rows = this.dy + 2;
    this.zone = new Float32Array(rows);
    const zonePx = this.spill * 0.55;
    if (zonePx < 1) return;
    const cellD = this.cell / this.ds;
    const start = this.viewH - zonePx;
    // la rampa llega a 1 un poco antes del borde: el último tramo apaga del todo y deja un margen limpio
    const span = zonePx * 0.75;
    for (let J = 0; J < rows; J++) {
      const y = (J - 0.5) * cellD - this.padY; // y en px de CSS dentro del canvas
      const t = Math.min(1, Math.max(0, (y - start) / span));
      this.zone[J] = t * t * (3 - 2 * t);
    }
  }

  // Ruido suave y repetible (bultos de unas pocas celdas) para dar carácter al borde.
  private makeNoise(w: number, h: number, seed: number) {
    const out = new Float32Array(w * h);
    let state = (seed * 2654435761) >>> 0;
    const rnd = () => {
      state = (state * 1664525 + 1013904223) >>> 0;
      return (state / 4294967296) * 2 - 1;
    };
    const octave = (spacing: number, weight: number) => {
      const gw = Math.ceil(w / spacing) + 2;
      const gh = Math.ceil(h / spacing) + 2;
      const lattice = new Float32Array(gw * gh);
      for (let i = 0; i < lattice.length; i++) lattice[i] = rnd();
      for (let y = 0; y < h; y++) {
        const fy = y / spacing;
        const y0 = Math.floor(fy);
        let ty = fy - y0;
        ty = ty * ty * (3 - 2 * ty);
        for (let x = 0; x < w; x++) {
          const fx = x / spacing;
          const x0 = Math.floor(fx);
          let tx = fx - x0;
          tx = tx * tx * (3 - 2 * tx);
          const a = lattice[x0 + y0 * gw] ?? 0;
          const b = lattice[x0 + 1 + y0 * gw] ?? 0;
          const c = lattice[x0 + (y0 + 1) * gw] ?? 0;
          const d = lattice[x0 + 1 + (y0 + 1) * gw] ?? 0;
          const top = a + (b - a) * tx;
          const bot = c + (d - c) * tx;
          out[x + y * w] = (out[x + y * w] ?? 0) + (top + (bot - top) * ty) * weight;
        }
      }
    };
    octave(5, 0.65);
    octave(11, 0.35);
    return out;
  }

  setFocus(focus: Focus) {
    this.focus = focus;
  }

  /**
   * El canvas puede ser más alto que el escenario: la tinta se derrama por debajo del borde del hero y no
   * se corta. Las piezas se siguen acomodando solo dentro del escenario (igual que la imagen de base) y, en
   * el derrame, continúan con la última fila visible de la pieza. Llamar antes de resize().
   */
  setSpill(px: number) {
    this.spill = Math.max(0, px);
  }

  /**
   * Empuja toda la tinta hacia abajo (positivo) o hacia arriba (negativo), en px de CSS por segundo, sin tocar el
   * resto del líquido. Sirve para que la tinta acompañe al scroll en vez de subir pegada a la página.
   */
  setDrift(pxPerSecond: number) {
    this.drift = ((pxPerSecond / 1000) * 16.67) / this.cell;
  }

  /** Cambia la pieza que se ve dentro de la tinta (con un cruce suave si ya había otra). */
  setArt(art: InkArt | null, now: number) {
    if (art === this.cur) return;
    this.prev = this.cur;
    this.cur = art;
    this.fadeStart = now;
  }

  get isAlive() {
    return this.visible;
  }

  /** Posición del mouse (o dedo) en px de CSS dentro del escenario. */
  pointer(x: number, y: number, now: number) {
    if (!this.hasPointer || now - this.lastMove > 400) {
      this.px = x;
      this.py = y;
      this.svx = 0;
      this.svy = 0;
      this.hasPointer = true;
    }
    this.tx = x;
    this.ty = y;
    this.lastMove = now;
  }

  /** El dedo se levantó: el próximo toque arranca de cero, sin trazo desde el punto anterior. */
  release() {
    this.hasPointer = false;
  }

  clear() {
    this.u.fill(0);
    this.v.fill(0);
    this.p.fill(0);
    this.dye.fill(0);
    this.dye0.fill(0);
    this.age.fill(0);
    this.age0.fill(0);
    this.visible = false;
    this.hasPointer = false;
    this.sink?.(null);
    this.view.globalCompositeOperation = "source-over";
    this.view.clearRect(0, 0, this.view.canvas.width, this.view.canvas.height);
  }

  // Suelta empuje y tinta en un punto (px de CSS de la pantalla).
  private splat(
    x: number,
    y: number,
    vx: number,
    vy: number,
    ink: number,
    rCells: number,
    inkCells: number,
  ) {
    const { gx, gy } = this;
    const s = gx + 2;
    const ci = (x + this.padX) / this.cell + 0.5;
    const cj = (y + this.padY) / this.cell + 0.5;
    const sigma2 = (rCells * 0.5) ** 2;
    const reach = Math.ceil(rCells * 1.3);
    const i0 = Math.max(1, Math.floor(ci - reach));
    const i1 = Math.min(gx, Math.ceil(ci + reach));
    const j0 = Math.max(1, Math.floor(cj - reach));
    const j1 = Math.min(gy, Math.ceil(cj + reach));
    const push = this.cfg.push;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const w = Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / (2 * sigma2));
        const k = i + j * s;
        this.u[k] = (this.u[k] ?? 0) + vx * push * w;
        this.v[k] = (this.v[k] ?? 0) + vy * push * w;
      }
    }
    // En la zona de apagado del final del canvas no se suelta tinta (así nunca nace pegada al borde)
    const row = Math.round((y + this.padY) / (this.cell / this.ds) + 0.5);
    ink *= 1 - (this.zone[row] ?? 0);
    if (ink <= 0.001) return;
    const ds = this.ds;
    const sd = this.dx + 2;
    const cI = (x + this.padX) / (this.cell / ds) + 0.5;
    const cJ = (y + this.padY) / (this.cell / ds) + 0.5;
    const rd = inkCells * ds;
    const sg2 = (rd * 0.55) ** 2;
    const rr = Math.ceil(rd * 1.3);
    const I0 = Math.max(1, Math.floor(cI - rr));
    const I1 = Math.min(this.dx, Math.ceil(cI + rr));
    const J0 = Math.max(1, Math.floor(cJ - rr));
    const J1 = Math.min(this.dy, Math.ceil(cJ + rr));
    for (let J = J0; J <= J1; J++) {
      for (let I = I0; I <= I1; I++) {
        const w = Math.exp(-((I - cI) ** 2 + (J - cJ) ** 2) / (2 * sg2)) * ink;
        const k = I + J * sd;
        const d0 = this.dye[k] ?? 0;
        const d1 = Math.min(1.2, d0 + w);
        // La tinta nueva "rejuvenece" lo que toca: la edad se mezcla hacia cero.
        const a0 = this.age[k] ?? 0;
        this.age[k] = d1 > 0 ? a0 * (d0 / d1) : 0;
        this.dye[k] = d1;
      }
    }
  }

  private setVelocityBounds() {
    const { gx, gy } = this;
    const s = gx + 2;
    const u = this.u;
    const v = this.v;
    for (let j = 1; j <= gy; j++) {
      u[j * s] = -(u[1 + j * s] ?? 0);
      u[gx + 1 + j * s] = -(u[gx + j * s] ?? 0);
      v[j * s] = v[1 + j * s] ?? 0;
      v[gx + 1 + j * s] = v[gx + j * s] ?? 0;
    }
    for (let i = 1; i <= gx; i++) {
      v[i] = -(v[i + s] ?? 0);
      v[i + (gy + 1) * s] = -(v[i + gy * s] ?? 0);
      u[i] = u[i + s] ?? 0;
      u[i + (gy + 1) * s] = u[i + gy * s] ?? 0;
    }
  }

  private advectVelocity(dt: number) {
    const { gx, gy } = this;
    const s = gx + 2;
    const { u, v, u0, v0 } = this;
    u0.set(u);
    v0.set(v);
    const max = gx + 0.5;
    const maxY = gy + 0.5;
    for (let j = 1; j <= gy; j++) {
      for (let i = 1; i <= gx; i++) {
        const k = i + j * s;
        let x = i - dt * (u0[k] ?? 0);
        let y = j - dt * (v0[k] ?? 0);
        x = x < 0.5 ? 0.5 : x > max ? max : x;
        y = y < 0.5 ? 0.5 : y > maxY ? maxY : y;
        const i0 = Math.floor(x);
        const j0 = Math.floor(y);
        const fx = x - i0;
        const fy = y - j0;
        const a = i0 + j0 * s;
        const w00 = (1 - fx) * (1 - fy);
        const w10 = fx * (1 - fy);
        const w01 = (1 - fx) * fy;
        const w11 = fx * fy;
        u[k] =
          w00 * (u0[a] ?? 0) +
          w10 * (u0[a + 1] ?? 0) +
          w01 * (u0[a + s] ?? 0) +
          w11 * (u0[a + s + 1] ?? 0);
        v[k] =
          w00 * (v0[a] ?? 0) +
          w10 * (v0[a + 1] ?? 0) +
          w01 * (v0[a + s] ?? 0) +
          w11 * (v0[a + s + 1] ?? 0);
      }
    }
  }

  // Pega cada celda con sus vecinas (viscosidad): el líquido se vuelve espeso y parejo.
  private diffuseVelocity(a: number) {
    if (a <= 0) return;
    const { gx, gy } = this;
    const s = gx + 2;
    const { u, v, u0, v0 } = this;
    u0.set(u);
    v0.set(v);
    const keep = 1 - 4 * a;
    for (let j = 1; j <= gy; j++) {
      for (let i = 1; i <= gx; i++) {
        const k = i + j * s;
        u[k] =
          keep * (u0[k] ?? 0) +
          a * ((u0[k - 1] ?? 0) + (u0[k + 1] ?? 0) + (u0[k - s] ?? 0) + (u0[k + s] ?? 0));
        v[k] =
          keep * (v0[k] ?? 0) +
          a * ((v0[k - 1] ?? 0) + (v0[k + 1] ?? 0) + (v0[k - s] ?? 0) + (v0[k + s] ?? 0));
      }
    }
  }

  // Quita al flujo la parte que "comprime" el líquido, así gira y rodea al mouse en vez de apilarse.
  private project(iterations: number) {
    const { gx, gy } = this;
    const s = gx + 2;
    const { u, v, p, div } = this;
    for (let j = 1; j <= gy; j++) {
      for (let i = 1; i <= gx; i++) {
        const k = i + j * s;
        div[k] = -0.5 * ((u[k + 1] ?? 0) - (u[k - 1] ?? 0) + (v[k + s] ?? 0) - (v[k - s] ?? 0));
        p[k] = 0;
      }
    }
    for (let it = 0; it < iterations; it++) {
      for (let j = 1; j <= gy; j++) {
        for (let i = 1; i <= gx; i++) {
          const k = i + j * s;
          p[k] =
            ((div[k] ?? 0) +
              (p[k - 1] ?? 0) +
              (p[k + 1] ?? 0) +
              (p[k - s] ?? 0) +
              (p[k + s] ?? 0)) *
            0.25;
        }
      }
      for (let j = 1; j <= gy; j++) {
        p[j * s] = p[1 + j * s] ?? 0;
        p[gx + 1 + j * s] = p[gx + j * s] ?? 0;
      }
      for (let i = 1; i <= gx; i++) {
        p[i] = p[i + s] ?? 0;
        p[i + (gy + 1) * s] = p[i + gy * s] ?? 0;
      }
    }
    for (let j = 1; j <= gy; j++) {
      for (let i = 1; i <= gx; i++) {
        const k = i + j * s;
        u[k] = (u[k] ?? 0) - 0.5 * ((p[k + 1] ?? 0) - (p[k - 1] ?? 0));
        v[k] = (v[k] ?? 0) - 0.5 * ((p[k + s] ?? 0) - (p[k - s] ?? 0));
      }
    }
  }

  // La tinta (y su edad) viajan con el flujo.
  private advectDye(dt: number, dtMs: number) {
    const { gx, dx, dy, ds } = this;
    const s = gx + 2;
    const sd = dx + 2;
    const { u, v, dye, dye0, age, age0 } = this;
    dye0.set(dye);
    age0.set(age);
    const maxX = dx + 0.5;
    const maxY = dy + 0.5;
    const vmax = gx + 0.5;
    const vmaxY = this.gy + 0.5;
    const sharpen = this.cfg.sharpen;
    for (let J = 1; J <= dy; J++) {
      // el empuje hacia abajo se va apagando en la zona del final del canvas
      const drift = this.drift * (1 - (this.zone[J] ?? 0));
      let fy = (J - 0.5) / ds + 0.5;
      fy = fy > vmaxY ? vmaxY : fy;
      const j0 = Math.floor(fy);
      const ty = fy - j0;
      for (let I = 1; I <= dx; I++) {
        let fx = (I - 0.5) / ds + 0.5;
        fx = fx > vmax ? vmax : fx;
        const i0 = Math.floor(fx);
        const tx = fx - i0;
        const a = i0 + j0 * s;
        const w00 = (1 - tx) * (1 - ty);
        const w10 = tx * (1 - ty);
        const w01 = (1 - tx) * ty;
        const w11 = tx * ty;
        const vx =
          w00 * (u[a] ?? 0) +
          w10 * (u[a + 1] ?? 0) +
          w01 * (u[a + s] ?? 0) +
          w11 * (u[a + s + 1] ?? 0);
        const vy =
          w00 * (v[a] ?? 0) +
          w10 * (v[a + 1] ?? 0) +
          w01 * (v[a + s] ?? 0) +
          w11 * (v[a + s + 1] ?? 0);
        let x = I - dt * ds * vx;
        let y = J - dt * ds * (vy + drift);
        x = x < 0.5 ? 0.5 : x > maxX ? maxX : x;
        y = y < 0.5 ? 0.5 : y > maxY ? maxY : y;
        const ii = Math.floor(x);
        const jj = Math.floor(y);
        const rx = x - ii;
        const ry = y - jj;
        const b = ii + jj * sd;
        const q00 = (1 - rx) * (1 - ry);
        const q10 = rx * (1 - ry);
        const q01 = (1 - rx) * ry;
        const q11 = rx * ry;
        let d =
          q00 * (dye0[b] ?? 0) +
          q10 * (dye0[b + 1] ?? 0) +
          q01 * (dye0[b + sd] ?? 0) +
          q11 * (dye0[b + sd + 1] ?? 0);
        // La edad se promedia ponderada por la cantidad de tinta de cada vecina.
        const w0 = q00 * (dye0[b] ?? 0);
        const w1 = q10 * (dye0[b + 1] ?? 0);
        const w2 = q01 * (dye0[b + sd] ?? 0);
        const w3 = q11 * (dye0[b + sd + 1] ?? 0);
        const wsum = w0 + w1 + w2 + w3;
        const k = I + J * sd;
        let ag =
          wsum > 1e-5
            ? (w0 * (age0[b] ?? 0) +
                w1 * (age0[b + 1] ?? 0) +
                w2 * (age0[b + sd] ?? 0) +
                w3 * (age0[b + sd + 1] ?? 0)) /
              wsum
            : 0;
        d = d + sharpen * (d * d * (3 - 2 * d) - d);
        if (d < 0.004) {
          d = 0;
          ag = 0;
        } else {
          ag += dtMs;
        }
        dye[k] = d > 1.2 ? 1.2 : d;
        age[k] = ag;
      }
    }
  }

  // Movimiento del borde: la tinta joven se ensancha y la vieja se retira, a velocidad pareja.
  private moveEdges(dt: number) {
    const { dx, dy } = this;
    const sd = dx + 2;
    const c = this.cfg;
    const cellD = this.cell / this.ds;
    const perFrame = (this.viewW / cellD) * (dt / 60); // celdas por cuadro por cada "ancho por segundo"
    const growV = c.grow * perFrame;
    const shrinkV = c.shrink * perFrame;
    const { dye, dye0, age } = this;
    dye0.set(dye);
    for (let J = 1; J <= dy; J++) {
      const z = this.zone[J] ?? 0;
      for (let I = 1; I <= dx; I++) {
        const k = I + J * sd;
        const d = dye0[k] ?? 0;
        // Solo hay borde donde la tinta cambia: lejos del borde no se hace nada.
        const l = (dye0[k - 1] ?? 0) - d;
        const r = (dye0[k + 1] ?? 0) - d;
        const t = (dye0[k - sd] ?? 0) - d;
        const b = (dye0[k + sd] ?? 0) - d;
        if (l === 0 && r === 0 && t === 0 && b === 0) continue;
        const a = age[k] ?? 0;
        // En la zona de apagado la tinta no crece y se retira como si fuera vieja
        const young = (a < c.growMs ? 1 - a / c.growMs : 0) * (1 - z);
        const old = Math.max(a > c.holdMs ? Math.min(1, (a - c.holdMs) / c.rampMs) : 0, z);
        const speed = shrinkV * old - growV * young; // positivo = se retira
        if (speed > 0) {
          // Retiro: la tinta baja donde tiene vecinas con menos tinta que ella.
          const gxn = Math.min(0, l) ** 2 + Math.min(0, r) ** 2;
          const gyn = Math.min(0, t) ** 2 + Math.min(0, b) ** 2;
          const g = Math.sqrt(gxn + gyn);
          const nd = d - speed * g;
          dye[k] = nd < 0 ? 0 : nd;
        } else if (speed < 0) {
          // Ensanche: la tinta sube donde tiene vecinas con más tinta que ella.
          const gxn = Math.max(0, l) ** 2 + Math.max(0, r) ** 2;
          const gyn = Math.max(0, t) ** 2 + Math.max(0, b) ** 2;
          const g = Math.sqrt(gxn + gyn);
          const nd = d - speed * g;
          dye[k] = nd > 1.2 ? 1.2 : nd;
        }
      }
    }
  }

  // Convierte un nodo (punto donde el contorno cruza un lado de la grilla) en coordenadas de pantalla.
  private nodeXY(id: number, f: Float32Array, out: Float32Array, at: number, k: number) {
    const W = this.dx + 2;
    const base = id >> 1;
    const I = base % W;
    const J = (base - I) / W;
    let x: number;
    let y: number;
    if ((id & 1) === 0) {
      const v0 = f[base] ?? 0;
      const v1 = f[base + 1] ?? 0;
      x = I + (CUT - v0) / (v1 - v0);
      y = J;
    } else {
      const v0 = f[base] ?? 0;
      const v1 = f[base + W] ?? 0;
      x = I;
      y = J + (CUT - v0) / (v1 - v0);
    }
    const cellD = this.cell / this.ds;
    out[at] = ((x - 0.5) * cellD - this.padX) * k;
    out[at + 1] = ((y - 0.5) * cellD - this.padY) * k;
  }

  /** Avanza un cuadro. Devuelve true mientras haya algo que seguir dibujando. */
  step(now: number): boolean {
    const c = this.cfg;
    const dtMs = Math.min(50, Math.max(1, this.lastTime ? now - this.lastTime : 16.67));
    this.lastTime = now;
    const dt = dtMs / 16.67;

    // 1) El mouse empuja el líquido y le suelta tinta.
    let moving = false;
    if (this.hasPointer) {
      const mx = this.tx - this.px;
      const my = this.ty - this.py;
      const dist = Math.hypot(mx, my);
      if (dist > 0.3) {
        moving = true;
        this.svx += (mx / dt / this.cell - this.svx) * 0.5;
        this.svy += (my / dt / this.cell - this.svy) * 0.5;
        const rPx = c.radius * this.viewW;
        const rCells = rPx / this.cell;
        const inkCells = (c.inkRadius * this.viewW) / this.cell;
        const n = Math.max(1, Math.ceil(dist / (rPx * 0.35)));
        const speed = Math.hypot(this.svx, this.svy);
        const ink = (c.emit * Math.min(1, speed / 0.8)) / Math.sqrt(n);
        for (let i = 1; i <= n; i++) {
          const f = i / n;
          this.splat(this.px + mx * f, this.py + my * f, this.svx, this.svy, ink, rCells, inkCells);
        }
        this.px = this.tx;
        this.py = this.ty;
      } else {
        this.svx *= 0.7;
        this.svy *= 0.7;
      }
    }

    // 2) El líquido avanza: se arrastra a sí mismo, se frena un poco (espesor) y no se comprime.
    this.advectVelocity(dt);
    const damp = Math.pow(c.viscosity, dt);
    const n = this.u.length;
    for (let k = 0; k < n; k++) {
      this.u[k] = (this.u[k] ?? 0) * damp;
      this.v[k] = (this.v[k] ?? 0) * damp;
    }
    this.setVelocityBounds();
    this.diffuseVelocity(c.smooth);
    this.setVelocityBounds();
    this.project(Math.max(1, Math.round(c.iterations)));
    this.setVelocityBounds();

    // 3) La tinta viaja con el flujo, y su borde se ensancha o se retira según la edad.
    this.advectDye(dt, dtMs);
    this.moveEdges(dt);
    this.absorbZone(dt);

    // En modo trazado no se dibuja nada: se entrega el contorno tal cual.
    if (this.sink) {
      const found = this.tracePath(1, now);
      this.visible = found > 0;
      this.sink(this.visible ? this.pathString : null);
      return this.visible || moving || now - this.lastMove < 800;
    }

    // 4) Se dibuja: contorno exacto (curva vectorial) que recorta la pieza.
    const W = this.view.canvas.width;
    const H = this.view.canvas.height;
    const v = this.view;
    v.globalCompositeOperation = "source-over";
    v.globalAlpha = 1;
    v.clearRect(0, 0, W, H);
    const loops = this.tracePath(W / this.viewW, now);
    this.visible = loops > 0;
    if (this.visible) {
      v.fillStyle = "#0a0a0a";
      v.fill("evenodd");
      v.globalCompositeOperation = "source-in";
      const fade = this.prev ? Math.min(1, (now - this.fadeStart) / c.fadeMs) : 1;
      if (this.cur || this.prev) {
        const first = fade < 1 && this.prev ? this.prev : this.cur;
        if (first) this.drawArt(first, W, H);
        if (fade < 1 && this.prev && this.cur) {
          v.globalCompositeOperation = "source-atop";
          v.globalAlpha = fade;
          this.drawArt(this.cur, W, H);
          v.globalAlpha = 1;
        }
        if (fade >= 1) this.prev = null;
      } else {
        v.fillRect(0, 0, W, H);
      }
      v.globalCompositeOperation = "source-over";
    }
    return this.visible || moving || now - this.lastMove < 800;
  }

  // Busca el contorno de la tinta (marching squares), lo une en curvas cerradas y lo deja
  // armado como trazado del canvas. Devuelve cuántas curvas hay.
  private tracePath(k: number, now: number): number {
    const { dx, dy } = this;
    const W = dx + 2;
    const F = this.blur;
    const T = this.tmp;
    const D = this.dye;
    // Suavizado mínimo: saca el "ruido" de la grilla para que el contorno salga redondeado.
    for (let J = 1; J <= dy; J++) {
      let i = 1 + J * W;
      for (let I = 1; I <= dx; I++, i++) {
        T[i] = 0.25 * (D[i - 1] ?? 0) + 0.5 * (D[i] ?? 0) + 0.25 * (D[i + 1] ?? 0);
      }
    }
    const rough = this.cfg.rough;
    const wa = Math.cos(now * 0.0006) * rough;
    const wb = Math.sin(now * 0.0006) * rough;
    const NA = this.noiseA;
    const NB = this.noiseB;
    for (let J = 1; J <= dy; J++) {
      let i = 1 + J * W;
      for (let I = 1; I <= dx; I++, i++) {
        const b = 0.25 * (T[i - W] ?? 0) + 0.5 * (T[i] ?? 0) + 0.25 * (T[i + W] ?? 0);
        // El ruido solo actúa cerca del borde, así no aparecen manchas sueltas en el medio ni afuera.
        const e = (b - CUT) / 0.4;
        const near = e > -1 && e < 1 ? 1 - e * e : 0;
        F[i] = near > 0 ? b + near * (wa * (NA[i] ?? 0) + wb * (NB[i] ?? 0)) : b;
      }
    }
    this.frameId++;
    const fid = this.frameId;
    const adjA = this.adjA;
    const adjB = this.adjB;
    const mark = this.mark;
    const nodes = this.nodes;
    let count = 0;
    const link = (a: number, b: number) => {
      if (mark[a] !== fid) {
        mark[a] = fid;
        adjA[a] = b;
        adjB[a] = -1;
        nodes[count++] = a;
      } else {
        adjB[a] = b;
      }
      if (mark[b] !== fid) {
        mark[b] = fid;
        adjA[b] = a;
        adjB[b] = -1;
        nodes[count++] = b;
      } else {
        adjB[b] = a;
      }
    };
    for (let J = 0; J <= dy; J++) {
      for (let I = 0; I <= dx; I++) {
        const i = I + J * W;
        const c0 = (F[i] ?? 0) >= CUT ? 1 : 0;
        const c1 = (F[i + 1] ?? 0) >= CUT ? 2 : 0;
        const c2 = (F[i + W + 1] ?? 0) >= CUT ? 4 : 0;
        const c3 = (F[i + W] ?? 0) >= CUT ? 8 : 0;
        const s = c0 | c1 | c2 | c3;
        if (s === 0 || s === 15) continue;
        const Te = 2 * i; // lado de arriba
        const Be = 2 * (i + W); // lado de abajo
        const Le = 2 * i + 1; // lado izquierdo
        const Re = 2 * (i + 1) + 1; // lado derecho
        switch (s) {
          case 1:
          case 14:
            link(Le, Te);
            break;
          case 2:
          case 13:
            link(Te, Re);
            break;
          case 3:
          case 12:
            link(Le, Re);
            break;
          case 4:
          case 11:
            link(Re, Be);
            break;
          case 6:
          case 9:
            link(Te, Be);
            break;
          case 7:
          case 8:
            link(Le, Be);
            break;
          case 5: {
            const center =
              ((F[i] ?? 0) + (F[i + 1] ?? 0) + (F[i + W] ?? 0) + (F[i + W + 1] ?? 0)) * 0.25;
            if (center >= CUT) {
              link(Te, Re);
              link(Le, Be);
            } else {
              link(Le, Te);
              link(Re, Be);
            }
            break;
          }
          default: {
            // caso 10
            const center =
              ((F[i] ?? 0) + (F[i + 1] ?? 0) + (F[i + W] ?? 0) + (F[i + W + 1] ?? 0)) * 0.25;
            if (center >= CUT) {
              link(Le, Te);
              link(Re, Be);
            } else {
              link(Te, Re);
              link(Le, Be);
            }
          }
        }
      }
    }
    this.nodeCount = count;
    if (count < 6) return 0;

    // Une los segmentos en curvas cerradas y las dibuja con curvas suaves entre puntos medios.
    const ctx = this.view;
    const parts: string[] | null = this.sink ? [] : null;
    if (!parts) ctx.beginPath();
    let loops = 0;
    let pts = this.pts;
    for (let n0 = 0; n0 < count; n0++) {
      const start = nodes[n0] ?? 0;
      if (mark[start] !== fid) continue;
      // Se marca como visitado usando un valor negativo en "mark".
      let len = 0;
      let prev = -1;
      let cur = start;
      let guard = 0;
      while (guard++ < 200000) {
        if (len + 2 > pts.length) {
          const bigger = new Float32Array(pts.length * 2);
          bigger.set(pts);
          pts = bigger;
          this.pts = pts;
        }
        this.nodeXY(cur, F, pts, len, k);
        len += 2;
        mark[cur] = -fid;
        const a = adjA[cur] ?? -1;
        const b = adjB[cur] ?? -1;
        let next = a !== prev ? a : b;
        if (next === -1 || (a === prev && b === prev)) next = a === prev ? b : a;
        if (next === -1) break;
        if (next === start) break;
        if (mark[next] === -fid) break;
        prev = cur;
        cur = next;
      }
      const m = len / 2;
      if (m < 6) continue;
      loops++;
      const x0 = ((pts[0] ?? 0) + (pts[(m - 1) * 2] ?? 0)) * 0.5;
      const y0 = ((pts[1] ?? 0) + (pts[(m - 1) * 2 + 1] ?? 0)) * 0.5;
      if (parts) parts.push(`M${x0.toFixed(1)} ${y0.toFixed(1)}`);
      else ctx.moveTo(x0, y0);
      for (let q = 0; q < m; q++) {
        const ax = pts[q * 2] ?? 0;
        const ay = pts[q * 2 + 1] ?? 0;
        const q2 = (q + 1) % m;
        const bx = pts[q2 * 2] ?? 0;
        const by = pts[q2 * 2 + 1] ?? 0;
        if (parts) {
          parts.push(
            `Q${ax.toFixed(1)} ${ay.toFixed(1)} ${((ax + bx) * 0.5).toFixed(1)} ${((ay + by) * 0.5).toFixed(1)}`,
          );
        } else {
          ctx.quadraticCurveTo(ax, ay, (ax + bx) * 0.5, (ay + by) * 0.5);
        }
      }
      if (parts) parts.push("Z");
      else ctx.closePath();
    }
    this.pathString = parts ? parts.join("") : "";
    return loops;
  }

  private drawArt(art: InkArt, W: number, H: number) {
    // px de canvas por px de CSS, para pasar el derrame a las medidas del canvas
    const spillPx = this.spill * (W / this.viewW);
    if (spillPx < 0.5) {
      // Sin derrame: la pieza llena el canvas, como siempre
      const r = coverRect(art.width, art.height, W, H, this.focus);
      this.view.drawImage(art.image, r.dx, r.dy, r.dw, r.dh);
      return;
    }
    // Con derrame la pieza se arma completa en una capa aparte y se dibuja de una sola vez. No se puede dibujar
    // en dos pasadas: el modo "source-in" borra todo lo que queda fuera de lo que se dibuja en cada pasada.
    this.view.drawImage(this.artLayer(art, W, H, spillPx), 0, 0);
  }

  /**
   * La pieza ya acomodada para un canvas con derrame: dentro del escenario va igual que la imagen de base y,
   * por debajo, la última fila visible de la pieza se estira hacia abajo (así la tinta no se corta en el borde).
   * Se guarda la de las últimas piezas usadas, porque armarla cuesta más que dibujarla.
   */
  private artLayer(art: InkArt, W: number, H: number, spillPx: number) {
    const f = this.focus;
    const hit = this.layers.find(
      (l) =>
        l.art === art &&
        l.w === W &&
        l.h === H &&
        l.spill === spillPx &&
        l.fx === f.x &&
        l.fy === f.y,
    );
    if (hit) return hit.canvas;
    const canvas: CanvasImageSource & { width: number; height: number } =
      typeof OffscreenCanvas !== "undefined"
        ? new OffscreenCanvas(W, H)
        : Object.assign(document.createElement("canvas"), { width: W, height: H });
    const g = canvas.getContext("2d") as CanvasRenderingContext2D;
    const stageH = Math.max(1, H - spillPx);
    const r = coverRect(art.width, art.height, W, stageH, f);
    const scale = r.dh / art.height;
    // Solo la parte de la pieza que cae dentro del escenario (si sobra alto, no se pasa al derrame)
    const top = Math.max(0, r.dy);
    const bottom = Math.min(stageH, r.dy + r.dh);
    if (bottom > top) {
      g.drawImage(
        art.image,
        0,
        (top - r.dy) / scale,
        art.width,
        (bottom - top) / scale,
        r.dx,
        top,
        r.dw,
        bottom - top,
      );
    }
    const row = Math.min(art.height - 1, Math.max(0, Math.floor((bottom - r.dy) / scale) - 1));
    g.drawImage(art.image, 0, row, art.width, 1, r.dx, stageH, r.dw, H - stageH);
    // Más abajo del borde del hero no hay pieza: la última fila estirada se funde enseguida en tinta lisa,
    // así no quedan rayas verticales y el derrame puede ser alto sin que se note el estirado.
    const fade = Math.min(spillPx, Math.max(24, W * 0.04));
    const gradient = g.createLinearGradient(0, stageH, 0, stageH + fade);
    gradient.addColorStop(0, "rgba(10,10,10,0)");
    gradient.addColorStop(1, "rgba(10,10,10,1)");
    g.fillStyle = gradient;
    g.fillRect(0, stageH, W, fade);
    if (spillPx > fade) {
      g.fillStyle = "#0a0a0a";
      g.fillRect(0, stageH + fade, W, spillPx - fade);
    }
    this.layers.push({ art, w: W, h: H, spill: spillPx, fx: f.x, fy: f.y, canvas });
    if (this.layers.length > 3) this.layers.shift();
    return canvas;
  }
}
