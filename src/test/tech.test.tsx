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

  it("es una sola franja simple: sin copia en negativo ni efecto de tinta", () => {
    const { container } = render(<TechSection />);
    expect(container.querySelectorAll(".tech-pane").length).toBe(1);
    expect(container.querySelectorAll(".tech-chip").length).toBe(tools.length * 3);
    expect(container.querySelector(".tech-ink")).toBeNull();
    expect(container.querySelector("[inert]")).toBeNull();
    expect(container.querySelector("canvas")).toBeNull();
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

  it("con la cinta en marcha, hay a lo sumo una herramienta encendida", async () => {
    const { container } = render(<TechSection />);
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(container.querySelectorAll(".tech-chip.is-active").length).toBeLessThanOrEqual(1);
  });

  it("con reducir movimiento la cinta queda quieta y en varias filas", () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    try {
      const { container } = render(<TechSection />);
      expect(container.querySelector(".tech-marquee")?.classList.contains("is-static")).toBe(true);
      expect(container.querySelector(".tech-chip.is-active")).toBeNull();
    } finally {
      window.matchMedia = original;
    }
  });
});
