// Cuentas de la pantalla de carga: cómo avanza la carga y cómo se mueve el líquido que llena el logo,
// como un jarro de vidrio visto de costado. No toca el DOM: así se puede probar fuera del navegador.

export const loaderTiming = {
  /** Pausa con el beige solo (ms) antes de que empiece a entrar la tinta. */
  appearMs: 500,
  /** Lo mínimo que tarda en llenarse (ms), aunque todo ya esté en caché: para que se vea. */
  minFillMs: 3000,
  /** Pasado este tiempo (ms) se da por cargado igual, para no hacer esperar. */
  maxWaitMs: 6000,
  /** Mientras se espera, la tinta sube sola hasta acá aunque no haya llegado nada (0 a 1). */
  creepTo: 0.3,
  /** Pausa con el logo lleno antes de la explosión (ms). */
  holdMs: 350,
  /** La explosión beige: crece suave desde el logo y deja ver el home detrás (ms). */
  spreadMs: 1200,
};

/** Clave de sessionStorage: si está, en esta visita ya se vio la carga. */
export const loaderSeenKey = "disainer-intro";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Hasta dónde tiene que llegar la tinta: lo cargado de verdad, con un avance lento propio
 * mientras tanto, y todo lleno si se pasó el tiempo máximo.
 */
export function loaderTarget(loaded: number, elapsedMs: number) {
  if (elapsedMs >= loaderTiming.maxWaitMs) return 1;
  const creep = loaderTiming.creepTo * (1 - Math.exp(-elapsedMs / 1500));
  return clamp01(Math.max(loaded, creep));
}

/**
 * Un paso de lo que se ve lleno: va hacia el objetivo, pero nunca más rápido que llenar todo en
 * minFillMs. Nunca retrocede.
 */
export function stepProgress(shown: number, target: number, dtMs: number) {
  const maxStep = dtMs / loaderTiming.minFillMs;
  return clamp01(shown + Math.max(0, Math.min(target - shown, maxStep)));
}

const f = (n: number) => (Math.round(n * 10) / 10).toString();

/**
 * La superficie del líquido, como en un jarro de vidrio que se llena y se mira de costado.
 *
 * Es una simulación simple de ondas en una cuerda: el chorro que cae de arriba golpea la superficie en
 * un punto que se va corriendo, y de ahí salen ondas que viajan, rebotan contra las paredes del jarro y
 * se van calmando. Además todo el líquido se mece un poco de lado a lado. Cuando deja de entrar
 * líquido, la superficie se aquieta sola.
 *
 * Las alturas son fracciones del alto del logo (positivo = más abajo, como en la pantalla).
 */
export class LiquidSurface {
  readonly y: Float32Array;
  private v: Float32Array;
  private tilt = 0;
  private tiltV = 0;
  private nextHit = 0;
  private time = 0;
  private seed: number;

  constructor(
    readonly columns = 72,
    seed = 1,
  ) {
    this.y = new Float32Array(columns);
    this.v = new Float32Array(columns);
    this.seed = seed;
  }

  private random() {
    // Generador repetible (mismo resultado en cada visita y en los tests)
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  /** Avanza dtMs. "pour" (0 a 1) es cuánto líquido está entrando: con 0 no hay chorro. */
  step(dtMs: number, pour: number) {
    const n = this.columns;
    const dtTotal = Math.min(dtMs, 64) / 1000;
    this.time += dtTotal * 1000;
    // Donde cae el chorro: se va corriendo despacio de un lado al otro
    if (pour > 0 && this.time >= this.nextHit) {
      const at = (0.5 + 0.38 * Math.sin(this.time / 1300)) * (n - 1);
      const strength = (0.55 + 0.5 * this.random()) * pour;
      for (let i = 0; i < n; i++) {
        const d = (i - at) / 2.6;
        this.v[i] = (this.v[i] ?? 0) + strength * Math.exp(-d * d);
      }
      // El golpe también mece un poco todo el líquido
      this.tiltV += (this.random() - 0.5) * 0.35 * pour;
      this.nextHit = this.time + 70 + 110 * this.random();
    }
    const sub = Math.max(1, Math.ceil(dtTotal / (1 / 240)));
    const dt = dtTotal / sub;
    const speed2 = 34 * 34; // velocidad de las ondas, en columnas por segundo, al cuadrado
    for (let s = 0; s < sub; s++) {
      for (let i = 0; i < n; i++) {
        const left = this.y[i === 0 ? 0 : i - 1] ?? 0;
        const right = this.y[i === n - 1 ? n - 1 : i + 1] ?? 0;
        const here = this.y[i] ?? 0;
        const a = speed2 * (left + right - 2 * here) - 5 * here - 2.2 * (this.v[i] ?? 0);
        this.v[i] = (this.v[i] ?? 0) + a * dt;
      }
      let mean = 0;
      for (let i = 0; i < n; i++) {
        const next = Math.max(-0.08, Math.min(0.08, (this.y[i] ?? 0) + (this.v[i] ?? 0) * dt));
        this.y[i] = next;
        mean += next;
      }
      // El líquido no aparece ni desaparece: lo que sube de un lado baja del otro
      mean /= n;
      for (let i = 0; i < n; i++) this.y[i] = (this.y[i] ?? 0) - mean;
      // El vaivén de lado a lado: un péndulo que se va frenando
      this.tiltV += (-26 * this.tilt - 1.6 * this.tiltV) * dt;
      this.tilt = Math.max(-0.05, Math.min(0.05, this.tilt + this.tiltV * dt));
    }
  }

  /** Altura de la superficie en la columna i, sumando el vaivén. */
  offset(i: number) {
    const u = i / (this.columns - 1);
    return (this.y[i] ?? 0) + this.tilt * (u - 0.5) * 2;
  }
}

/**
 * El líquido dentro del logo, en px de la caja del logo (w × h): todo lo que está por debajo de la
 * superficie. "fill" es cuánto se llenó (0 vacío, 1 lleno).
 */
export function liquidPath(w: number, h: number, fill: number, surface: LiquidSurface) {
  const k = clamp01(fill);
  if (k <= 0) return "";
  if (k >= 1) return `M-2 -2H${f(w + 2)}V${f(h + 2)}H-2Z`;
  const level = h * (1 - k);
  const n = surface.columns;
  let d = `M-2 ${f(h + 2)}`;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * (w + 4) - 2;
    d += `L${f(x)} ${f(level + surface.offset(i) * h)}`;
  }
  return `${d}L${f(w + 2)} ${f(h + 2)}Z`;
}

/** Suavizado para la explosión. */
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
