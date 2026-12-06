import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteFooter } from "@/components/site/shell";
import { policies } from "@/lib/policies-data";

beforeEach(() => {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
});
afterEach(cleanup);

function scrollTo(y: number) {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  act(() => {
    fireEvent.scroll(window);
  });
}

describe("footer", () => {
  it("tiene el texto de marca, los enlaces, las cuatro políticas y las redes", () => {
    const { container, getAllByText } = render(<SiteFooter />);
    // el texto aparece dos veces: en el footer y en su copia en negativo
    expect(getAllByText(/Elevando marcas mediante el diseño estratégico/).length).toBe(2);
    const real = container.querySelector("footer > .footer-pane") as HTMLElement;
    const hrefs = Array.from(real.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    for (const href of ["/", "/filosofia", "/servicios", "/trabajos", "/contacto"]) {
      expect(hrefs).toContain(href);
    }
    for (const policy of policies) expect(hrefs).toContain(`/politicas/${policy.slug}`);
    const social = real.querySelectorAll<HTMLAnchorElement>(".social-links a");
    expect(social.length).toBe(3);
    for (const link of social) {
      expect(link.getAttribute("rel")).toContain("noopener");
      expect(link.getAttribute("aria-label")).toBeTruthy();
    }
    expect(real.textContent).toContain(`${new Date().getFullYear()} IMDisainer`);
  });

  it("el nombre gigante es solo decoración (no se lee ni se repite como título)", () => {
    const { container } = render(<SiteFooter />);
    const giants = container.querySelectorAll(".footer-giant");
    expect(giants.length).toBe(2);
    for (const giant of giants) expect(giant.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll("h1").length).toBe(0);
  });

  it("la copia en negativo dice lo mismo, no se puede enfocar y no suma enlaces", () => {
    const { container } = render(<SiteFooter />);
    const real = container.querySelector("footer > .footer-pane") as HTMLElement;
    const layer = container.querySelector(".footer-ink") as HTMLElement;
    expect(layer.getAttribute("aria-hidden")).toBe("true");
    expect(layer.hasAttribute("inert")).toBe(true);
    expect(layer.querySelectorAll("a[href], button").length).toBe(0);
    expect(layer.textContent).toBe(real.textContent);
  });
});

describe("flecha de volver arriba", () => {
  it("está oculta arriba de todo, aparece al bajar y vuelve al inicio al tocarla", () => {
    const { getByLabelText } = render(<SiteFooter />);
    const button = getByLabelText("Volver arriba");
    expect(button.classList.contains("is-visible")).toBe(false);
    expect(button.getAttribute("tabindex")).toBe("-1");
    scrollTo(1200);
    expect(button.classList.contains("is-visible")).toBe(true);
    expect(button.getAttribute("tabindex")).toBe("0");
    fireEvent.click(button);
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
    scrollTo(100);
    expect(button.classList.contains("is-visible")).toBe(false);
  });
});
