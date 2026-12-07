// Cuentas del reel "cartel del subte": el video arranca ocupando toda la pantalla y, a medida que se
// scrollea, la cámara se aleja hasta mostrar que es un cartel en la pared del subte.
// No toca el DOM: así se puede probar fuera del navegador.

/**
 * Medidas de la foto del subte (public/video/subte-lejos.webp, 3840 × 2160) y del hueco del cartel, en
 * px de la foto. El hueco toma 1 px del marco negro de cada lado para que no asome una línea beige.
 */
export const subte = {
  width: 3840,
  height: 2160,
  screen: { x: 1438, y: 730, w: 962, h: 610 },
};

export const reelScroll = {
  /** Cuánto dura el tramo fijo, en alturas de pantalla (la sección mide 1 + esto). */
  pinVh: 2,
  /** Parte del tramo fijo que tarda en alejarse; el resto queda quieto mostrando el subte. */
  zoomEnd: 0.72,
  /** En pantallas angostas el cartel ocupa a lo sumo esta parte del ancho al final. */
  fitWidth: 0.92,
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** 0 cuando la sección toca el borde de arriba, 1 cuando termina el tramo fijo. */
export function reelProgress(sectionTop: number, sectionHeight: number, viewHeight: number) {
  const run = sectionHeight - viewHeight;
  if (run <= 0) return 1;
  return clamp01(-sectionTop / run);
}

/** Tamaño de la escena (la foto) sin transformar: cubre la pantalla, como object-fit: cover. */
export function sceneSize(viewW: number, viewH: number) {
  const ratio = subte.width / subte.height;
  const w = Math.max(viewW, viewH * ratio);
  return { w, h: w / ratio };
}

/** Punto de la foto alrededor del cual se escala: el centro del cartel (en fracciones de la foto). */
export const screenOrigin = {
  x: (subte.screen.x + subte.screen.w / 2) / subte.width,
  y: (subte.screen.y + subte.screen.h / 2) / subte.height,
};

/**
 * Cómo se ve la escena en el progreso p (0 a 1): escala y corrimiento (en px) a aplicar alrededor del
 * centro del cartel. Al principio el cartel cubre toda la pantalla; al final se ve el subte entero.
 */
export function reelFrame(p: number, viewW: number, viewH: number) {
  const scene = sceneSize(viewW, viewH);
  const screenW = (subte.screen.w / subte.width) * scene.w;
  const screenH = (subte.screen.h / subte.height) * scene.h;
  // Distancia del centro del cartel al centro de la escena
  const ox = (screenOrigin.x - 0.5) * scene.w;
  const oy = (screenOrigin.y - 0.5) * scene.h;
  const start = Math.max(viewW / screenW, viewH / screenH);
  const end = Math.min(1, (reelScroll.fitWidth * viewW) / screenW);
  const t = easeInOutCubic(clamp01(p / reelScroll.zoomEnd));
  // La escala cambia en proporción (no en línea recta): así el alejamiento se siente parejo.
  const scale = Math.exp(Math.log(start) + (Math.log(end) - Math.log(start)) * t);
  return { scale, x: -ox * (1 - t), y: -oy * (1 - t), scene };
}
