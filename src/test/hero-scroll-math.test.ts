import { afterEach, describe, expect, it } from "vitest";
import { decayDrift, heroActive, heroScroll, pushDrift } from "@/lib/hero-scroll";

const original = { ...heroScroll };
afterEach(() => Object.assign(heroScroll, original));

describe("reglas del scroll del hero", () => {
  it("se apaga cuando el borde de abajo del hero sube de la mitad de la pantalla", () => {
    expect(heroActive(900, 1000, true)).toBe(true);
    expect(heroActive(520, 1000, true)).toBe(true);
    expect(heroActive(480, 1000, true)).toBe(false);
  });

  it("para reactivarlo hay que volver más arriba que donde se apagó", () => {
    // entre 50 % y 62 %: apagado queda apagado y prendido queda prendido (no titila)
    expect(heroActive(560, 1000, true)).toBe(true);
    expect(heroActive(560, 1000, false)).toBe(false);
    expect(heroActive(630, 1000, false)).toBe(true);
  });

  it("scrollear hacia abajo empuja la tinta hacia abajo, con tope, y hacia arriba al revés", () => {
    expect(pushDrift(0, 20)).toBe(20 * heroScroll.kick);
    expect(pushDrift(0, 10_000)).toBe(heroScroll.maxDrift);
    expect(pushDrift(0, -20)).toBe(-20 * heroScroll.kick);
    expect(pushDrift(0, -10_000)).toBe(-heroScroll.maxDrift);
    expect(pushDrift(100, 0)).toBe(100);
  });

  it("el empuje se reduce a la mitad cada halfLifeMs y termina en cero", () => {
    expect(decayDrift(200, heroScroll.halfLifeMs)).toBeCloseTo(100, 5);
    expect(decayDrift(-200, heroScroll.halfLifeMs)).toBeCloseTo(-100, 5);
    let d = 260;
    for (let i = 0; i < 600; i++) d = decayDrift(d, 16.67);
    expect(d).toBe(0);
  });

  it("los tiempos de permanencia y desvanecimiento son de unos segundos", () => {
    expect(original.lingerMs).toBeGreaterThanOrEqual(2000);
    expect(original.fadeMs).toBeGreaterThanOrEqual(500);
    expect(original.activeAgain).toBeGreaterThan(original.activeUntil);
  });
});
