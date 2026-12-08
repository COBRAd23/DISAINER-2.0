import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { daysSince, PhilosophyPage } from "@/components/site/philosophy";
import { philosophy } from "@/lib/philosophy-data";
import { Route } from "@/routes/filosofia";

afterEach(cleanup);

describe("página de Filosofía", () => {
  it("tiene un solo h1 y las secciones en orden, con enlaces internos", () => {
    const { container } = render(<PhilosophyPage />);
    expect(container.querySelectorAll("h1").length).toBe(1);
    expect(container.querySelector("h1")?.textContent).toBe("Filosofía.");
    const ids = Array.from(container.querySelectorAll("main > section[id]")).map((s) => s.id);
    expect(ids).toEqual(["quien-soy", "principios", "camino", "en-la-practica"]);
    expect(container.querySelectorAll(".section-label").length).toBeGreaterThanOrEqual(4);
  });

  it("repite el texto del inicio y lo completa", () => {
    const { container } = render(<PhilosophyPage />);
    const text = container.textContent ?? "";
    // lo que ya dice el inicio
    expect(text).toContain("Soy Agustín González Lartigue, diseñador gráfico y desarrollador web");
    expect(text).toContain(
      "Creo en las ideas claras, el diseño con intención y el trabajo mano a mano",
    );
    expect(text).toContain("20 años");
    // lo nuevo
    expect(philosophy.who.length).toBeGreaterThan(2);
    expect(container.querySelectorAll(".principles-grid .process-step").length).toBe(
      philosophy.principles.length,
    );
    expect(container.querySelectorAll(".path-grid .process-step").length).toBe(
      philosophy.path.length,
    );
  });

  it("enlaza a la Filosofía de Trabajo, a servicios y a trabajos", () => {
    const { container } = render(<PhilosophyPage />);
    const hrefs = Array.from(container.querySelectorAll(".phi-links a")).map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs).toEqual(["/politicas/filosofia-de-trabajo", "/servicios", "/trabajos"]);
  });

  it("declara su título, descripción, canónica y datos de la persona para buscadores", () => {
    const head = (
      Route.options.head as () => {
        meta: { title?: string; name?: string; content?: string }[];
        links: { rel: string; href: string }[];
        scripts: { type: string; children: string }[];
      }
    )();
    expect(head.meta[0]?.title).toContain("Filosofía");
    expect((head.meta[0]?.title ?? "").length).toBeLessThanOrEqual(70);
    const description = head.meta.find((m) => m.name === "description")?.content ?? "";
    expect(description.length).toBeGreaterThan(100);
    expect(description.length).toBeLessThanOrEqual(175);
    expect(head.links[0]?.href).toBe("https://iamdisainer.com/filosofia");
    const person = JSON.parse(head.scripts[0]?.children ?? "{}");
    expect(person["@type"]).toBe("Person");
    expect(person.name).toBe("Agustín González Lartigue");
    expect(person.address.addressLocality).toBe("Zárate");
  });

  it("cuenta la trayectoria en días, con los casos y desde Zárate al mundo", () => {
    expect(daysSince("2006-12-01", new Date("2006-12-11T12:00:00"))).toBe(10);
    expect(daysSince("2030-01-01", new Date("2026-01-01T00:00:00"))).toBe(0);
    const { container } = render(<PhilosophyPage />);
    expect(container.querySelector(".experience")?.textContent).toBe("Mi historia.");
    const facts = Array.from(container.querySelectorAll(".phi-facts dd")).map((dd) => dd.textContent);
    expect(facts).toEqual(["días de oficio", "casos de éxito", "Buenos Aires, Argentina, al mundo"]);
    const days = container.querySelector(".phi-facts dt")?.textContent ?? "";
    expect(Number(days.replace(/\./g, ""))).toBe(daysSince(philosophy.careerStart));
  });
});
