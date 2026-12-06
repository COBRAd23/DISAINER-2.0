import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RelatedWorks, ServicePage } from "@/components/site/content";
import { projects, services } from "@/lib/site-data";

beforeEach(() => {
  window.matchMedia = ((query: string) => ({
    matches: !query.includes("reduce"),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
  // jsdom no dibuja canvas: sin contexto el motor de tinta no arranca y solo queda el seguimiento de tarjetas
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  // cada tarjeta mide 300 de ancho y están una al lado de la otra
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    let left = 0;
    if (this.classList.contains("related-tile")) {
      left = Array.from(this.parentElement?.children ?? []).indexOf(this) * 320;
    }
    const isTile = this.classList.contains("related-tile");
    return {
      left,
      right: left + (isTile ? 300 : 1000),
      top: 0,
      bottom: isTile ? 250 : 400,
      width: isTile ? 300 : 1000,
      height: isTile ? 250 : 400,
      x: left,
      y: 0,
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

const sample = projects.slice(0, 3);

describe("trabajos relacionados con la tinta del hero", () => {
  it("cada trabajo es una tarjeta con link, y la capa de portadas es solo decoración", () => {
    const { container } = render(<RelatedWorks projects={sample} />);
    const tiles = container.querySelectorAll("a.related-tile");
    const copies = container.querySelectorAll(".related-ink-tile");
    expect(tiles.length).toBe(sample.length);
    expect(copies.length).toBe(sample.length);
    tiles.forEach((tile, i) => {
      expect(tile.getAttribute("href")).toBe(`/trabajos/${sample[i]?.slug}`);
      expect(tile.querySelector("h3")?.textContent).toBe(sample[i]?.name);
      // la portada real (con su texto alternativo) sigue estando para celulares y buscadores
      expect(tile.querySelector("img.tile-photo")?.getAttribute("alt")).toBeTruthy();
    });
    const layer = container.querySelector(".related-ink");
    expect(layer?.getAttribute("aria-hidden")).toBe("true");
    expect(layer?.hasAttribute("inert")).toBe(true);
    expect(layer?.querySelectorAll("a[href], button, h3").length).toBe(0);
    // las imágenes de la capa son decorativas: no repiten el texto alternativo
    for (const img of layer?.querySelectorAll("img") ?? [])
      expect(img.getAttribute("alt")).toBe("");
    expect(container.querySelectorAll("h3").length).toBe(sample.length);
  });

  it("la copia dice lo mismo que la tarjeta real", () => {
    const { container } = render(<RelatedWorks projects={sample} />);
    const copies = Array.from(container.querySelectorAll(".related-ink-tile"));
    copies.forEach((copy, i) => {
      expect(copy.querySelector(".tile-title")?.textContent).toBe(sample[i]?.name);
      expect(copy.querySelector("p")?.textContent).toBe(sample[i]?.category);
    });
  });

  it("la portada de la tarjeta bajo el mouse se marca y se desmarca al salir", () => {
    const { container } = render(<RelatedWorks projects={sample} />);
    const copies = Array.from(container.querySelectorAll(".related-ink-tile"));
    const marked = () => copies.map((c) => c.classList.contains("is-hover"));
    moveMouse(100, 100);
    expect(marked()[0]).toBe(true);
    if (copies.length > 1) {
      moveMouse(400, 100);
      expect(marked()[0]).toBe(false);
      expect(marked()[1]).toBe(true);
    }
    moveMouse(5000, 5000);
    expect(marked().every((v) => !v)).toBe(true);
  });

  it("la página de servicio usa las tarjetas con tinta en sus trabajos relacionados", () => {
    const service = services[0];
    if (!service) throw new Error("no hay servicios de prueba");
    const { container } = render(<ServicePage service={service} />);
    const expected = projects.filter((p) => service.related.includes(p.slug)).length;
    expect(container.querySelectorAll("a.related-tile").length).toBe(expected);
    expect(container.querySelector(".related-wrap")).not.toBeNull();
  });
});
