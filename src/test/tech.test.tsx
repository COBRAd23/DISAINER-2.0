import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TechSection } from "@/components/site/tech";
import { tools } from "@/lib/tech-data";

afterEach(cleanup);

describe("sección de tecnologías", () => {
  it("lista las herramientas para lectores de pantalla una sola vez y repite la cinta solo de adorno", () => {
    const { container } = render(<TechSection />);
    expect(container.querySelectorAll("h2").length).toBe(1);
    expect(container.querySelector("#tech-title")?.textContent).toBe("Tecnologías.");
    const screenReader = container.querySelectorAll(".sr-only");
    expect(screenReader.length).toBe(1);
    for (const tool of tools) expect(screenReader[0]?.textContent).toContain(tool.name);
    for (const marquee of container.querySelectorAll(".tech-marquee")) {
      expect(marquee.getAttribute("aria-hidden")).toBe("true");
    }
    const real = container.querySelector("section > .tech-pane") as HTMLElement;
    expect(real.querySelectorAll(".tech-chip").length).toBe(tools.length * 3);
  });

  it("la copia en negativo tiene lo mismo, queda oculta y sin foco", () => {
    const { container } = render(<TechSection />);
    const real = container.querySelector("section > .tech-pane") as HTMLElement;
    const layer = container.querySelector(".tech-ink") as HTMLElement;
    expect(layer.getAttribute("aria-hidden")).toBe("true");
    expect(layer.hasAttribute("inert")).toBe(true);
    expect(layer.querySelectorAll("h2, a, button").length).toBe(0);
    expect(layer.querySelectorAll(".tech-chip").length).toBe(tools.length * 3);
    expect(layer.querySelector(".tech-title")?.textContent).toBe("Tecnologías.");
    expect(layer.querySelector(".section-label")?.textContent).toBe(
      real.querySelector(".section-label")?.textContent,
    );
  });

  it("la lista de herramientas no tiene repetidas y cada una trae su logo", () => {
    expect(new Set(tools.map((t) => t.name)).size).toBe(tools.length);
    for (const tool of tools) {
      expect(tool.icon.viewBox).toMatch(/^0 0 \d+ \d+$/);
      expect(tool.icon.paths.length).toBeGreaterThan(0);
      for (const d of tool.icon.paths) expect(d.startsWith("M") || d.startsWith("m")).toBe(true);
    }
  });

  it("cada herramienta muestra su logo antes del nombre, y los logos son decorativos", () => {
    const { container } = render(<TechSection />);
    const chips = container.querySelectorAll("section > .tech-pane .tech-chip");
    expect(chips.length).toBe(tools.length * 3);
    chips.forEach((chip, i) => {
      const svg = chip.querySelector("svg.tech-icon");
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute("aria-hidden")).toBe("true");
      expect(svg?.getAttribute("fill")).toBe("currentColor");
      expect(chip.firstElementChild).toBe(svg);
      expect(chip.textContent).toBe(tools[i % tools.length]?.name);
    });
    // las siglas de antes ya no están
    expect(container.querySelector(".tech-code")).toBeNull();
    // el logo vaciado de Firefly usa la regla par-impar
    const firefly = container.querySelector("svg[fill-rule='evenodd']");
    expect(firefly).not.toBeNull();
  });

  it("con la cinta en marcha, hay a lo sumo una herramienta encendida por copia y las dos coinciden", async () => {
    const { container } = render(<TechSection />);
    await new Promise((resolve) => setTimeout(resolve, 80));
    const real = container.querySelectorAll("section > .tech-pane .tech-chip.is-active");
    const copy = container.querySelectorAll(".tech-ink .tech-chip.is-active");
    expect(real.length).toBeLessThanOrEqual(1);
    expect(copy.length).toBe(real.length);
  });
});
