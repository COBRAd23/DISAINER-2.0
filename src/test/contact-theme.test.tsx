import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ContactPage, inkThemeClass, inkThemeHeadScript } from "@/components/site/contact-page";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove(inkThemeClass);
});

describe("Contacto en negativo", () => {
  it("la página da vuelta la paleta mientras está abierta y la devuelve al irse", () => {
    const html = document.documentElement;
    const { unmount } = render(<ContactPage />);
    expect(html.classList.contains(inkThemeClass)).toBe(true);
    unmount();
    expect(html.classList.contains(inkThemeClass)).toBe(false);
  });

  it("el script del <head> solo la activa en /contacto", () => {
    const html = document.documentElement;
    window.history.pushState({}, "", "/");
    new Function(inkThemeHeadScript)();
    expect(html.classList.contains(inkThemeClass)).toBe(false);
    window.history.pushState({}, "", "/contacto");
    new Function(inkThemeHeadScript)();
    expect(html.classList.contains(inkThemeClass)).toBe(true);
    window.history.pushState({}, "", "/");
  });
});
