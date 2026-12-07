// Cómo se comporta la tinta del hero cuando se scrollea. Se ajusta tocando estos números.
export const heroScroll = {
  /** Fracción del alto de la pantalla que tiene que seguir ocupando el hero (su borde de abajo) para que el hover siga activo. */
  activeUntil: 0.5,
  /** Para reactivarlo hay que volver un poco más arriba (así no titila justo en el límite). Mayor que activeUntil. */
  activeAgain: 0.62,
  /** Cuánto sigue viva la tinta (ms) después de que se apagó el hover, antes de empezar a desvanecerse. */
  lingerMs: 3200,
  /** Cuánto tarda en desvanecerse (ms). Al terminar se limpia. */
  fadeMs: 900,
  /** Empuje hacia abajo (px/s) por cada px que se scrollea: la tinta baja junto con el scroll. 0 = no baja. */
  kick: 4,
  /** Tope de ese empuje (px/s). */
  maxDrift: 160,
  /** Cada cuánto (ms) se reduce a la mitad el empuje, para que la tinta frene sola. */
  halfLifeMs: 600,
};

/** ¿Tiene que estar activo el hover? Con margen distinto para apagar y para reactivar. */
export function heroActive(bottom: number, viewport: number, wasActive: boolean) {
  return bottom > viewport * (wasActive ? heroScroll.activeUntil : heroScroll.activeAgain);
}

/** Suma al empuje lo que se scrolleó (positivo = hacia abajo), con tope. */
export function pushDrift(drift: number, scrolled: number) {
  const next = drift + scrolled * heroScroll.kick;
  return Math.max(-heroScroll.maxDrift, Math.min(heroScroll.maxDrift, next));
}

/** El empuje va frenando solo. */
export function decayDrift(drift: number, dtMs: number) {
  const next = drift * 0.5 ** (dtMs / heroScroll.halfLifeMs);
  return Math.abs(next) < 1 ? 0 : next;
}
