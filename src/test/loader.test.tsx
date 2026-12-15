import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { loaderHeadScript, SiteLoader } from "@/components/site/loader";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("is-loading");
  sessionStorage.clear();
});

const runHeadScript = () => new Function(loaderHeadScript)();

describe("pantalla de carga", () => {
  it("si no corresponde mostrarla, no deja nada en la página", () => {
    const { container } = render(<SiteLoader />);
    expect(container.querySelector(".site-loader")).toBeNull();
  });

  it("cuando corresponde, muestra la burbuja que se llena: el lienzo y su respaldo de vidrio, sin texto", () => {
    document.documentElement.classList.add("is-loading");
    const { container } = render(<SiteLoader />);
    const loader = container.querySelector(".site-loader") as HTMLElement;
    expect(loader.getAttribute("aria-hidden")).toBe("true");
    const bubble = loader.querySelector(".loader-bubble") as HTMLElement;
    expect(bubble.querySelector("canvas.loader-canvas")).not.toBeNull();
    // jsdom no tiene WebGL: queda el respaldo de CSS, un vidrio con su líquido
    expect(bubble.classList.contains("has-webgl")).toBe(false);
    expect(bubble.querySelector(".loader-glass > .loader-fill")).not.toBeNull();
    expect(loader.textContent).toBe("");
  });

  it("el script del <head> la activa solo en el home y una vez por visita", () => {
    const html = document.documentElement;
    expect(window.location.pathname).toBe("/");
    runHeadScript();
    expect(html.classList.contains("is-loading")).toBe(true);
    html.classList.remove("is-loading");
    sessionStorage.setItem("disainer-intro", "1");
    runHeadScript();
    expect(html.classList.contains("is-loading")).toBe(false);
  });
});
