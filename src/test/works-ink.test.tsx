import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FeaturedWorks } from "@/components/site/content";
import { projects } from "@/lib/site-data";

beforeEach(() => {
  // pantalla ancha con mouse, como en la compu
  window.matchMedia = ((query: string) => ({
    matches: !query.includes("reduce"),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
  // jsdom no dibuja canvas: sin contexto el motor de tinta no arranca y solo queda el seguimiento de filas
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  // cada fila mide 100 px de alto y están una debajo de otra
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    let top = 0;
    let height = 0;
    if (this.classList.contains("work-row")) {
      const index = Array.from(this.parentElement?.children ?? []).indexOf(this);
      top = index * 100;
      height = 100;
    }
    return {
      top,
      bottom: top + height,
      left: 0,
      right: 1000,
      width: 1000,
      height,
      x: 0,
      y: top,
      toJSON: () => ({}),
    } as DOMRect;
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function moveMouse(x: number, y: number) {
  const event = new Event("pointermove", { bubbles: true });
  Object.defineProperty(event, "pointerType", { value: "mouse" });
  Object.defineProperty(event, "clientX", { value: x });
  Object.defineProperty(event, "clientY", { value: y });
  act(() => {
    window.dispatchEvent(event);
  });
}

describe("trabajos seleccionados con la tinta del hero", () => {
  it("la capa de portadas copia cada fila, está oculta para lectores de pantalla y no se puede enfocar", () => {
    const { container } = render(<FeaturedWorks />);
    const rows = container.querySelectorAll("a.work-row");
    const copies = container.querySelectorAll(".work-ink-row");
    expect(rows.length).toBe(Math.min(5, projects.length));
    expect(rows.length).toBeGreaterThan(0);
    expect(copies.length).toBe(rows.length);
    const layer = container.querySelector(".works-ink");
    expect(layer?.getAttribute("aria-hidden")).toBe("true");
    expect(layer?.hasAttribute("inert")).toBe(true);
    expect(layer?.querySelectorAll("a[href], button, h3").length).toBe(0);
    rows.forEach((row, i) => {
      const copy = copies[i];
      expect(copy?.querySelector(".work-title")?.textContent).toBe(
        row.querySelector("h3")?.textContent,
      );
      expect(copy?.querySelector(".work-desc")?.textContent).toBe(
        row.querySelector("p")?.textContent,
      );
      expect(copy?.querySelector("img.work-image")?.getAttribute("src")).toContain("-cover.webp");
    });
    // los títulos de verdad siguen siendo uno por fila
    expect(container.querySelectorAll("h3").length).toBe(rows.length);
  });

  it("la portada de la fila que está bajo el mouse se marca, y se desmarca al salir de la lista", () => {
    const { container } = render(<FeaturedWorks />);
    const copies = Array.from(container.querySelectorAll(".work-ink-row"));
    const hovered = () => copies.map((c) => c.classList.contains("is-hover"));
    moveMouse(500, 50);
    expect(hovered()[0]).toBe(true);
    if (copies.length > 1) {
      moveMouse(500, 150);
      expect(hovered()[0]).toBe(false);
      expect(hovered()[1]).toBe(true);
    }
    moveMouse(500, 5000);
    expect(hovered().every((v) => !v)).toBe(true);
  });
});
