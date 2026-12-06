// Frentes de tinta: formas orgánicas que avanzan hasta llenar un rectángulo o toda la pantalla.
// Se usan con clip-path: path(...) para el menú, los barridos de hover y las portadas de trabajos,
// así todo el sitio comparte el mismo "fluir" que el hero. No dependen del DOM (se pueden probar solas).

export type Ease = (t: number) => number;

export const linear: Ease = (t) => t;
export const easeInOutCubic: Ease = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutCubic: Ease = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutSine: Ease = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeOutQuart: Ease = (t) => 1 - Math.pow(1 - t, 4);
/** Para los hover: arranca suave, avanza parejo y el último tramo (el que completa el rectángulo) es lento. */
export const inkFlow: Ease = (t) => 0.75 * easeInOutSine(t) + 0.25 * easeOutQuart(t);

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth01 = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
const f = (v: number) => (Math.round(v * 10) / 10).toString();

// Fase pseudoaleatoria repetible a partir de una semilla.
function phase(seed: number, k: number) {
  const s = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
  return (s - Math.floor(s)) * Math.PI * 2;
}

// Pasa por todos los puntos con curvas suaves (curvas entre puntos medios).
// Con "continue" el trazado sigue donde estaba (empieza con L en vez de M).
function smoothOpen(pts: [number, number][], cont = false) {
  const first = pts[0];
  const last = pts[pts.length - 1];
  if (!first || !last) return "";
  let d = `${cont ? "L" : "M"}${f(first[0])} ${f(first[1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (!a || !b) continue;
    d += `Q${f(a[0])} ${f(a[1])} ${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  }
  return d + `L${f(last[0])} ${f(last[1])}`;
}

// Gotita suave (circunferencia armada con curvas) para el hilo de la cola.
function bead(cx: number, cy: number, r: number) {
  const K = 8;
  const pts: [number, number][] = [];
  for (let k = 0; k < K; k++) {
    const a = (k / K) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * r * 1.08, cy + Math.sin(a) * r * 1.08]);
  }
  const first = pts[0];
  const last = pts[K - 1];
  if (!first || !last) return "";
  let d = `M${f((first[0] + last[0]) / 2)} ${f((first[1] + last[1]) / 2)}`;
  for (let i = 0; i < K; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % K];
    if (!a || !b) continue;
    d += `Q${f(a[0])} ${f(a[1])} ${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  }
  return d + "Z";
}

export type BandOptions = {
  /** Semilla: cambia la forma de la cabeza y del hilo. */
  seed?: number;
  /** Por qué lado entra la tinta (y por el mismo lado sigue de largo al irse). */
  dir?: "ltr" | "rtl";
};

/**
 * Banda de tinta que viaja por un rectángulo w × h, como un líquido por un canal.
 *  - head (0 a 1): avance de la cabeza. Va adelante, redonda: el centro avanza más que las paredes.
 *  - tail (0 a 1): avance de la cola. Se afina en un hilo largo con gotitas y sale por el mismo lado.
 * Con head = 1 y tail = 0 la fila está completa; con tail = 1 ya no queda nada.
 */
export function bandPath(w: number, h: number, head: number, tail: number, opts: BandOptions = {}) {
  const seed = opts.seed ?? 1;
  const hp = clamp01(head);
  const tp = clamp01(tail);
  const mirror = opts.dir === "rtl";
  const Lh = Math.max(34, h * 0.62); // largo de la nariz de la cabeza
  const Lt = Math.min(h * 5.5, w * 0.42); // largo del hilo de la cola
  const n = Math.max(14, Math.min(44, Math.round(h / 5)));
  const over = h * 0.3;
  const p1 = phase(seed, 1);
  const p2 = phase(seed, 2);
  const p3 = phase(seed, 3);
  // La nariz no es simétrica y se va acomodando despacio mientras avanza.
  const c = 0.5 + 0.17 * Math.sin(p1 + 1.5 * hp);
  const span = Math.max(c, 1 - c);
  const headBase = -Lh * 1.25 + hp * (w + Lh * 1.25);
  const tailBase = -Lt * 1.2 + tp * (w + Lh * 1.3 + Lt * 1.2);
  const headPts: [number, number][] = [];
  const tailPts: [number, number][] = [];
  for (let j = 0; j <= n; j++) {
    const y = -over + ((h + over * 2) * j) / n;
    const u = y / h;
    const d = (u - c) / span;
    const nose = Math.sqrt(Math.max(0, 1 - d * d)); // media elipse: cabeza redonda
    const ripple = 0.07 * Math.sin(Math.PI * 2 * 1.3 * u + p2 + 1.8 * hp);
    const xh = headBase + Lh * (nose + ripple * nose);
    // El hilo: el centro va más atrás que las paredes, así se afina hacia el centro.
    const m = Math.min(1, Math.abs(2 * u - 1));
    const wob = 0.05 * Math.sin(Math.PI * 2 * 2.1 * u + p3 + 2.2 * tp);
    const xt = Math.min(tailBase + Lt * (Math.pow(m, 0.65) + wob * m), xh);
    headPts.push([mirror ? w - xh : xh, y]);
    tailPts.push([mirror ? w - xt : xt, y]);
  }
  let d = smoothOpen(headPts);
  d += smoothOpen([...tailPts].reverse(), true) + "Z";
  // Gotitas sobre el hilo, cuando ya está bien finito.
  if (tp > 0.18 && tp < 0.97 && hp > 0.97) {
    const tipX = tailBase;
    const fade = Math.min(1, (tp - 0.18) / 0.15) * Math.min(1, (0.97 - tp) / 0.12);
    const r0 = Math.max(2.5, h * 0.05) * fade;
    for (let k = 0; k < 3; k++) {
      const bx = tipX - (k + 0.6) * Lt * 0.07 + Math.sin(p1 + k * 2.1) * Lt * 0.01;
      if (bx < -r0 || bx > w + r0) continue;
      const by = h / 2 + Math.sin(p2 + k * 1.7) * h * 0.05;
      const r = r0 * (1 - k * 0.2);
      d += bead(mirror ? w - bx : bx, by, r);
    }
  }
  return d;
}

/**
 * Mancha que crece desde un punto (cx, cy) hasta cubrir una pantalla entera.
 * "cover" es la distancia desde el punto a la esquina más lejana. Con p = 1 cubre todo.
 */
export function radialFrontPath(cx: number, cy: number, cover: number, p: number, seed = 1) {
  const t = clamp01(p);
  const R = cover * 1.12 * t;
  if (R < 0.5) return "";
  const bell = Math.pow(Math.sin(Math.PI * t), 0.8);
  const K = 72;
  const p1 = phase(seed, 11);
  const p2 = phase(seed, 12);
  const p3 = phase(seed, 13);
  const p4 = phase(seed, 14);
  const pts: [number, number][] = [];
  for (let k = 0; k < K; k++) {
    const a = (k / K) * Math.PI * 2;
    const noise =
      0.5 * Math.sin(2 * a + p1 + 1.3 * t) +
      0.32 * Math.sin(3 * a + p2 - 1.1 * t) +
      0.22 * Math.sin(5 * a + p3 + 2.0 * t) +
      0.1 * Math.sin(9 * a + p4 + 3.1 * t);
    const r = R * (1 + 0.36 * bell * noise);
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  const first = pts[0];
  const last = pts[K - 1];
  if (!first || !last) return "";
  let d = `M${f((first[0] + last[0]) / 2)} ${f((first[1] + last[1]) / 2)}`;
  for (let i = 0; i < K; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % K];
    if (!a || !b) continue;
    d += `Q${f(a[0])} ${f(a[1])} ${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  }
  return d + "Z";
}

/**
 * Explosión de tinta desde (cx, cy): una mancha con tentáculos que salen disparados y gotas sueltas por
 * delante. "cover" es la distancia a la esquina más lejana. Con p = 1 cubre toda la pantalla.
 */
export function burstPath(cx: number, cy: number, cover: number, p: number, seed = 1) {
  const t = clamp01(p);
  const R = cover * 1.2 * t;
  if (R < 0.5) return "";
  const bell = Math.pow(Math.sin(Math.PI * t), 0.7);
  const K = 120;
  const ph1 = phase(seed, 21);
  const ph2 = phase(seed, 22);
  const ph3 = phase(seed, 23);
  const ph4 = phase(seed, 24);
  const pts: [number, number][] = [];
  for (let k = 0; k < K; k++) {
    const a = (k / K) * Math.PI * 2;
    // Picos finos (tentáculos) de tres tamaños, que giran un poco mientras crece.
    const tentacles =
      0.9 * Math.pow(0.5 + 0.5 * Math.sin(5 * a + ph1 + 2.0 * t), 3) +
      0.7 * Math.pow(0.5 + 0.5 * Math.sin(8 * a + ph2 - 2.6 * t), 4) +
      0.5 * Math.pow(0.5 + 0.5 * Math.sin(13 * a + ph3 + 3.4 * t), 5);
    const r = R * (1 + bell * (0.5 * tentacles - 0.3 + 0.18 * Math.sin(2 * a + ph4)));
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  const first = pts[0];
  const last = pts[K - 1];
  if (!first || !last) return "";
  let d = `M${f((first[0] + last[0]) / 2)} ${f((first[1] + last[1]) / 2)}`;
  for (let i = 0; i < K; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % K];
    if (!a || !b) continue;
    d += `Q${f(a[0])} ${f(a[1])} ${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  }
  d += "Z";
  // Gotas disparadas por delante del frente.
  if (t > 0.03 && t < 0.8) {
    const fade = Math.pow(Math.sin(Math.PI * clamp01((t - 0.03) / 0.77)), 0.6);
    for (let i = 0; i < 18; i++) {
      const u = phase(seed, 40 + i) / (Math.PI * 2);
      const v = phase(seed, 70 + i) / (Math.PI * 2);
      const ang = u * Math.PI * 2;
      const dist = R * (1.06 + 0.5 * v);
      const rb = cover * (0.005 + 0.011 * v) * fade;
      if (rb < 1) continue;
      d += bead(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, rb);
    }
  }
  return d;
}

/** La inversa: toda la pantalla en negro con un agujero en forma de explosión que crece y deja ver lo de abajo. */
export function revealPath(
  w: number,
  h: number,
  cx: number,
  cy: number,
  cover: number,
  p: number,
  seed = 1,
) {
  return `M-20 -20H${f(w + 20)}V${f(h + 20)}H-20Z${burstPath(cx, cy, cover, p, seed)}`;
}

/** Convierte un trazado en el valor de clip-path (o oculta / muestra todo en los extremos). */
export function clipValue(pathData: string, p: number, hidden = "inset(0 100% 0 0)") {
  if (p >= 0.999) return "none";
  if (p <= 0.001 || !pathData) return hidden;
  return `path('${pathData}')`;
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Lleva un progreso de 0 a 1 (o de vuelta) con requestAnimationFrame y avisa en cada cuadro. */
export class InkTween {
  private raf = 0;
  private value = 0;
  private from = 0;
  private target = 0;
  private start = 0;
  private duration = 0;
  private done: (() => void) | undefined;

  constructor(
    private apply: (p: number) => void,
    private ease: Ease = easeInOutCubic,
  ) {}

  get progress() {
    return this.value;
  }

  get running() {
    return this.raf !== 0;
  }

  cancel() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** Salta directo a un valor, sin animar. */
  set(p: number) {
    this.cancel();
    this.value = p;
    this.apply(p);
  }

  /**
   * Anima hacia "target". Si ya estaba a mitad de camino, dura proporcionalmente menos.
   * Con "reducir movimiento" activado salta directo.
   */
  to(target: number, ms: number, done?: () => void) {
    this.cancel();
    this.done = done;
    const distance = Math.abs(target - this.value);
    if (prefersReducedMotion() || ms <= 0 || typeof requestAnimationFrame !== "function") {
      this.value = target;
      this.apply(target);
      done?.();
      return;
    }
    if (distance < 0.001) {
      this.value = target;
      this.apply(target);
      done?.();
      return;
    }
    this.apply(this.value);
    this.from = this.value;
    this.target = target;
    this.duration = Math.max(200, ms * distance);
    this.start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - this.start) / this.duration);
      this.value = this.from + (this.target - this.from) * this.ease(k);
      this.apply(this.value);
      if (k < 1) {
        this.raf = requestAnimationFrame(tick);
      } else {
        this.raf = 0;
        this.value = this.target;
        this.apply(this.target);
        const cb = this.done;
        this.done = undefined;
        cb?.();
      }
    };
    this.raf = requestAnimationFrame(tick);
  }
}

/**
 * Controla una banda de tinta en una fila: al entrar el mouse la cabeza recorre la fila; al irse,
 * la cola se afina y sale por el mismo lado. Si el mouse vuelve a mitad, la tinta se recompone.
 */
export class InkBand {
  private head: InkTween;
  private tail: InkTween;
  private w = 0;
  private h = 0;
  private dir: "ltr" | "rtl" = "ltr";

  constructor(
    private apply: (clip: string) => void,
    private opts: { seed?: number; enterMs?: number; exitMs?: number } = {},
  ) {
    this.head = new InkTween(() => this.render(), inkFlow);
    this.tail = new InkTween(() => this.render(), inkFlow);
  }

  setSize(w: number, h: number) {
    this.w = w;
    this.h = h;
  }

  private render() {
    const p = this.head.progress;
    const s = this.tail.progress;
    const bandOpts = { seed: this.opts.seed ?? 1, dir: this.dir };
    if (p <= 0.001 || s >= 0.999) {
      this.apply(this.dir === "rtl" ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)");
    } else if (p >= 0.999 && s <= 0.001) {
      this.apply("none");
    } else {
      this.apply(`path('${bandPath(this.w, this.h, p, s, bandOpts)}')`);
    }
  }

  get active() {
    return this.head.progress > 0.001 && this.tail.progress < 0.999;
  }

  enter(dir: "ltr" | "rtl") {
    const draining = this.tail.progress > 0.001 && this.tail.progress < 0.999;
    const empty = this.tail.progress >= 0.999 || this.head.progress <= 0.001;
    const enterMs = this.opts.enterMs ?? 1500;
    if (draining) {
      // Estaba yéndose: la tinta vuelve a recomponerse sin cambiar de lado.
      this.tail.to(0, (this.opts.exitMs ?? 1500) * 0.8);
      if (this.head.progress < 1) this.head.to(1, enterMs * 0.6);
      return;
    }
    if (empty) {
      this.dir = dir;
      this.tail.set(0);
      this.head.set(0);
    }
    if (this.head.progress < 1) this.head.to(1, enterMs);
  }

  leave() {
    if (!this.active) return;
    if (this.head.progress < 1) this.head.to(1, (this.opts.enterMs ?? 1500) * 0.7);
    if (this.tail.progress < 0.999 && !this.tail.running) this.tail.to(1, this.opts.exitMs ?? 1500);
  }

  reset() {
    this.head.set(0);
    this.tail.set(0);
  }

  cancel() {
    this.head.cancel();
    this.tail.cancel();
  }
}
