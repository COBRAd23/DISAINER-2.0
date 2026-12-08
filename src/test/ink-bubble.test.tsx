import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InkBubble } from "@/components/site/ink-bubble";
import { approach } from "@/lib/ink-bubble";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("burbuja de tinta del llamado final", () => {
  it("es un botón que lleva a Contacto, con nombre para lectores de pantalla", () => {
    // jsdom no tiene WebGL: queda la burbuja de respaldo
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container } = render(<InkBubble />);
    const link = container.querySelector("a.ink-bubble") as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe("/contacto");
    expect(link.getAttribute("aria-label")).toBe("Ir a contacto");
    expect(link.querySelector("canvas")?.getAttribute("aria-hidden")).toBe("true");
    expect(link.querySelector(".ink-bubble-fallback")).not.toBeNull();
    expect(link.classList.contains("has-webgl")).toBe(false);
  });

  it("los movimientos se suavizan: van hacia el objetivo sin pasarse", () => {
    let v = 0;
    for (let i = 0; i < 100; i++) {
      const next = approach(v, 1, 16, 200);
      expect(next).toBeGreaterThanOrEqual(v);
      expect(next).toBeLessThanOrEqual(1);
      v = next;
    }
    expect(v).toBeGreaterThan(0.95);
    expect(approach(0.5, 0, 200, 200)).toBeCloseTo(0.25);
  });
});
