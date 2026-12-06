import { StrictMode } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({
    select,
  }: {
    select: (s: { location: { pathname: string; hash: string } }) => string;
  }) => select({ location: { pathname: "/", hash: "" } }),
  useRouter: () => ({ history: { push } }),
}));

import { SiteHeader } from "@/components/site/shell";

beforeEach(() => {
  push.mockClear();
  vi.useFakeTimers({
    toFake: [
      "requestAnimationFrame",
      "cancelAnimationFrame",
      "performance",
      "setTimeout",
      "clearTimeout",
    ],
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

// Fija cómo responde matchMedia, sin depender de lo que defina el setup global del proyecto.
function mockMedia(opts: { reduce: boolean; hover?: boolean }) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("reduce")
      ? opts.reduce
      : query.includes("hover")
        ? !!opts.hover
        : false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
}

// jsdom no trae PointerEvent: se arma el evento a mano con el tipo de puntero que usa el navegador.
function pointer(el: Element, type: "pointerover" | "pointerout") {
  const event = new Event(type, { bubbles: true });
  Object.defineProperty(event, "pointerType", { value: "mouse" });
  act(() => {
    el.dispatchEvent(event);
  });
}

describe("menú con tinta", () => {
  it("se abre y se cierra recortando con una forma que avanza, y termina limpio", () => {
    const { container, getByLabelText } = render(
      <StrictMode>
        <SiteHeader />
      </StrictMode>,
    );
    const panel = container.querySelector<HTMLElement>("#site-menu");
    const content = container.querySelector<HTMLElement>(".menu-content");
    expect(panel).not.toBeNull();
    expect(content).not.toBeNull();
    expect(panel?.getAttribute("data-open")).toBe("false");

    fireEvent.click(getByLabelText("Abrir menú"));
    expect(panel?.getAttribute("data-open")).toBe("true");
    // desde el primer cuadro ya está recortado (sin un destello del menú entero)
    expect(panel?.style.clipPath).toMatch(/^inset\(/);

    act(() => {
      vi.advanceTimersByTime(300);
    });
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(panel?.style.clipPath).toBe("none");
    expect(content?.style.clipPath).toBe("none");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(panel?.getAttribute("data-open")).toBe("false");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    // al terminar de cerrar no queda ningún recorte puesto a mano
    expect(panel?.style.clipPath).toBe("");
    expect(content?.style.clipPath).toBe("");
  });

  it("tiene una copia en negativo del menú, oculta para lectores de pantalla y sin foco", () => {
    const { container } = render(<SiteHeader />);
    const layer = container.querySelector<HTMLElement>(".menu-ink-layer");
    expect(layer).not.toBeNull();
    expect(layer?.getAttribute("aria-hidden")).toBe("true");
    expect(layer?.hasAttribute("inert")).toBe(true);
    // mismos títulos que el menú de verdad, en el mismo orden
    const real = Array.from(container.querySelectorAll("a.menu-row .menu-row-text")).map(
      (el) => el.textContent,
    );
    const copy = Array.from(layer?.querySelectorAll(".menu-row-text") ?? []).map(
      (el) => el.textContent,
    );
    expect(real.length).toBe(5);
    expect(copy).toEqual(real);
    // la copia no suma links ni botones que se puedan enfocar
    expect(layer?.querySelectorAll("a[href], button").length).toBe(0);
  });

  it("la foto del menú no se carga hasta que el mouse se acerca al botón o se abre el menú", () => {
    const { container, getByLabelText } = render(<SiteHeader />);
    const layer = container.querySelector(".menu-ink-layer");
    expect(layer?.classList.contains("has-image")).toBe(false);
    fireEvent.focus(getByLabelText("Abrir menú"));
    expect(layer?.classList.contains("has-image")).toBe(true);
  });

  it("los títulos reales siguen siendo links y la página actual queda marcada", () => {
    const { container } = render(<SiteHeader />);
    const links = container.querySelectorAll<HTMLAnchorElement>("a.menu-row");
    expect(links.length).toBe(5);
    expect(container.querySelector("a.menu-row[aria-current='page']")?.textContent).toContain(
      "Inicio",
    );
  });

  describe("elegir un título", () => {
    function rowByLabel(container: HTMLElement, label: string) {
      return Array.from(container.querySelectorAll<HTMLAnchorElement>("a.menu-row")).find((a) =>
        a.textContent?.includes(label),
      ) as HTMLAnchorElement;
    }
    function open(utils: ReturnType<typeof render>) {
      fireEvent.click(utils.getByLabelText("Abrir menú"));
      act(() => {
        vi.advanceTimersByTime(1500);
      });
    }

    it('con "reducir movimiento" navega directo dentro del sitio y cierra el menú', () => {
      mockMedia({ reduce: true });
      const utils = render(<SiteHeader />);
      open(utils);
      const notPrevented = fireEvent.click(rowByLabel(utils.container, "Servicios"));
      expect(notPrevented).toBe(false); // se frenó la navegación completa del navegador
      expect(push).toHaveBeenCalledWith("/servicios");
      expect(utils.container.querySelector("#site-menu")?.getAttribute("data-open")).toBe("false");
    });

    it("si ya estás en esa página, solo se cierra el menú", () => {
      mockMedia({ reduce: false });
      const utils = render(<SiteHeader />);
      open(utils);
      fireEvent.click(rowByLabel(utils.container, "Inicio"));
      expect(push).not.toHaveBeenCalled();
      expect(utils.container.querySelector("#site-menu")?.getAttribute("data-open")).toBe("false");
    });

    it("con ctrl o cmd no se interfiere con el navegador (se abre en otra pestaña)", () => {
      mockMedia({ reduce: false });
      const utils = render(<SiteHeader />);
      open(utils);
      const notPrevented = fireEvent.click(rowByLabel(utils.container, "Servicios"), {
        ctrlKey: true,
      });
      expect(notPrevented).toBe(true);
      expect(push).not.toHaveBeenCalled();
    });

    it("con animación: la tinta explota desde el título y recién después se navega", () => {
      mockMedia({ reduce: false });
      const utils = render(<SiteHeader />);
      open(utils);
      fireEvent.click(rowByLabel(utils.container, "Servicios"));
      const burst = utils.container.querySelector<HTMLElement>(".ink-burst");
      expect(burst?.classList.contains("is-playing")).toBe(true);
      expect(burst?.querySelector(".ink-burst-title")?.textContent).toBe("Servicios");
      expect(push).not.toHaveBeenCalled();
      act(() => {
        vi.advanceTimersByTime(900);
      });
      expect(push).toHaveBeenCalledWith("/servicios");
      expect(burst?.style.clipPath).toBe("none"); // la pantalla quedó cubierta
    });
  });
});
