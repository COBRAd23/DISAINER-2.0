import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { loaderHeadScript, loaderLogo, SiteLoader } from "@/components/site/loader";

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

  it("cuando corresponde, el logo es un jarro invisible: solo la capa de tinta, sin base ni texto", () => {
    document.documentElement.classList.add("is-loading");
    const { container } = render(<SiteLoader />);
    const loader = container.querySelector(".site-loader") as HTMLElement;
    expect(loader.getAttribute("aria-hidden")).toBe("true");
    expect(loader.style.getPropertyValue("--loader-logo")).toContain(loaderLogo.src);
    const layers = Array.from(loader.querySelectorAll(".loader-logo > span"));
    expect(layers.map((l) => l.className)).toEqual(["loader-fill"]);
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
