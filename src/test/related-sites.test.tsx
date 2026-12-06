import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ServicePage } from "@/components/site/content";
import { RelatedSites } from "@/components/site/related-sites";
import { webProjects, webServiceSlug } from "@/lib/web-projects";
import { services } from "@/lib/site-data";

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      "requestAnimationFrame",
      "cancelAnimationFrame",
      "performance",
      "setTimeout",
      "clearTimeout",
    ],
  });
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.body.style.overflow = "";
});

const run = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe("datos de los sitios", () => {
  it("son tres, con dirección https, portada y texto alternativo", () => {
    expect(webProjects.map((p) => p.host)).toEqual([
      "afpviajes.com.ar",
      "edcarborismo.com.ar",
      "grbrasscatalogo.netlify.app",
    ]);
    for (const site of webProjects) {
      expect(site.url.startsWith("https://")).toBe(true);
      expect(site.url).toContain(site.host);
      expect(site.cover).toMatch(/^\/images\/(afp|edc|grbrass)-cover\.webp$/);
      expect(site.alt.length).toBeGreaterThan(30);
    }
    expect(webServiceSlug).toBe("diseno-web");
  });
});

describe("trabajos relacionados de Diseño web", () => {
  it("cada sitio es una tarjeta con su dirección, que abre en otra pestaña si no hay JavaScript", () => {
    const { container } = render(<RelatedSites />);
    const tiles = container.querySelectorAll<HTMLAnchorElement>("a.related-tile");
    expect(tiles.length).toBe(3);
    tiles.forEach((tile, i) => {
      expect(tile.getAttribute("href")).toBe(webProjects[i]?.url);
      expect(tile.getAttribute("target")).toBe("_blank");
      expect(tile.getAttribute("rel")).toContain("noopener");
      expect(tile.textContent).toContain(webProjects[i]?.host);
    });
  });

  it("al hacer clic se abre una ventana con el sitio adentro y no se navega", () => {
    const { container, queryByRole, getByRole } = render(<RelatedSites />);
    expect(queryByRole("dialog")).toBeNull();
    const tile = container.querySelectorAll<HTMLAnchorElement>("a.related-tile")[1] as HTMLElement;
    const notPrevented = fireEvent.click(tile, { clientX: 400, clientY: 300 });
    expect(notPrevented).toBe(false); // no se sigue el link
    run(900);
    const dialog = getByRole("dialog");
    expect(dialog.getAttribute("aria-label")).toBe("Sitio web de EDC Arborismo");
    const frame = dialog.querySelector("iframe");
    expect(frame?.getAttribute("src")).toBe("https://edcarborismo.com.ar/");
    expect(frame?.getAttribute("sandbox")).not.toContain("allow-top-navigation");
    expect(dialog.querySelector(".site-viewer-open")?.getAttribute("href")).toBe(
      "https://edcarborismo.com.ar/",
    );
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("se cierra con Escape y con la cruz, y libera la página", () => {
    const { container, getByRole, getByLabelText, queryByRole } = render(<RelatedSites />);
    const tile = container.querySelectorAll<HTMLAnchorElement>("a.related-tile")[0] as HTMLElement;
    fireEvent.click(tile);
    run(900);
    expect(getByRole("dialog").querySelector("iframe")).not.toBeNull();
    fireEvent.keyDown(document, { key: "Escape" });
    run(800);
    expect(container.querySelector("iframe")).toBeNull();
    expect(document.body.style.overflow).toBe("");
    // vuelve a abrirse y se cierra con la cruz
    fireEvent.click(tile);
    run(900);
    fireEvent.click(getByLabelText("Cerrar"));
    run(800);
    expect(container.querySelector("iframe")).toBeNull();
    expect(queryByRole("dialog", { hidden: false })).toBeNull();
  });

  it("con ctrl o cmd se deja al navegador abrir el sitio en otra pestaña", () => {
    const { container, queryByRole } = render(<RelatedSites />);
    const tile = container.querySelectorAll<HTMLAnchorElement>("a.related-tile")[0] as HTMLElement;
    const notPrevented = fireEvent.click(tile, { ctrlKey: true });
    expect(notPrevented).toBe(true);
    run(900);
    expect(queryByRole("dialog")).toBeNull();
  });
});

describe("página del servicio de Diseño web", () => {
  it("muestra los tres sitios, y los otros servicios siguen con sus trabajos", () => {
    const base = services[0];
    if (!base) throw new Error("no hay servicios de prueba");
    const web = render(<ServicePage service={{ ...base, slug: webServiceSlug }} />);
    expect(web.container.querySelectorAll("a.related-tile").length).toBe(3);
    expect(web.container.querySelector("a.related-tile")?.getAttribute("target")).toBe("_blank");
    // sin la nota de "imágenes de muestra", porque son sitios reales
    expect(web.container.textContent).not.toContain("Imágenes y descripciones de muestra");
    web.unmount();
    const other = render(<ServicePage service={{ ...base, slug: "branding" }} />);
    for (const tile of other.container.querySelectorAll("a.related-tile")) {
      expect(tile.getAttribute("href")).toMatch(/^\/trabajos\//);
    }
  });
});
