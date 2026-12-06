import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ServiceCards } from "@/components/site/content";
import { projects, serviceFaqs, services } from "@/lib/site-data";

describe("servicios", () => {
  it("son cinco, con número correlativo, nombre y dirección propios", () => {
    expect(services.map((s) => s.slug)).toEqual([
      "diseno-grafico",
      "branding",
      "diseno-web",
      "redes-sociales",
      "ux-ui",
    ]);
    expect(services.map((s) => s.number)).toEqual(["01", "02", "03", "04", "05"]);
    expect(new Set(services.map((s) => s.name)).size).toBe(services.length);
    for (const s of services) expect(s.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("cada servicio trae su texto completo, preguntas y trabajos que existen", () => {
    const slugs = new Set(projects.map((p) => p.slug));
    for (const s of services) {
      expect(s.tagline.length).toBeGreaterThan(10);
      expect(s.description.length).toBeGreaterThan(30);
      expect(s.intro.length).toBeGreaterThan(60);
      expect(s.included.length).toBeGreaterThanOrEqual(5);
      expect(s.related).toHaveLength(3);
      for (const slug of s.related) expect(slugs.has(slug)).toBe(true);
      expect(serviceFaqs(s)).toHaveLength(3);
    }
  });

  it("las tarjetas del inicio muestran los cinco servicios con su link", () => {
    const { container } = render(<ServiceCards />);
    const cards = Array.from(container.querySelectorAll<HTMLAnchorElement>("a.service-item"));
    expect(cards.map((a) => a.getAttribute("href"))).toEqual(
      services.map((s) => `/servicios/${s.slug}`),
    );
    expect(cards.map((a) => a.querySelector("h3")?.textContent)).toEqual(
      services.map((s) => s.name),
    );
    // todas tienen su marca (ícono o símbolo) y la descripción
    for (const card of cards) {
      expect(
        card.querySelector(".service-item-head svg, .service-item-head span.text-2xl"),
      ).not.toBeNull();
      expect(card.querySelector("p")?.textContent?.length).toBeGreaterThan(30);
    }
  });
});
