import { cleanup, render } from "@testing-library/react";
import { isNotFound } from "@tanstack/react-router";
import { afterEach, describe, expect, it } from "vitest";
import { PoliciesIndexPage, PolicyPage } from "@/components/site/policies";
import { findPolicy, formatPolicyDate, policies, sectionId } from "@/lib/policies-data";
import { Route as IndexRoute } from "@/routes/politicas.index";
import { Route as SlugRoute } from "@/routes/politicas.$slug";

afterEach(cleanup);

describe("datos de las políticas", () => {
  it("hay cuatro, con identificadores únicos y contenido real", () => {
    expect(policies.map((p) => p.slug)).toEqual([
      "filosofia-de-trabajo",
      "politica-de-privacidad",
      "terminos-y-condiciones",
      "responsabilidad-social",
    ]);
    expect(new Set(policies.map((p) => p.slug)).size).toBe(policies.length);
    for (const policy of policies) {
      expect(policy.sections.length).toBeGreaterThanOrEqual(5);
      expect(policy.description.length).toBeGreaterThan(60);
      expect(policy.description.length).toBeLessThanOrEqual(200);
      for (const section of policy.sections) {
        expect((section.paragraphs?.length ?? 0) + (section.list?.length ?? 0)).toBeGreaterThan(0);
      }
      // los títulos de las secciones no se repiten (se usan como enlaces internos)
      const ids = policy.sections.map((s) => sectionId(s.heading));
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("la fecha se escribe en español sin depender del servidor", () => {
    expect(formatPolicyDate("2026-12-05")).toBe("5 de diciembre de 2026");
    expect(formatPolicyDate("2027-01-31")).toBe("31 de enero de 2027");
  });

  it("los identificadores de sección salen sin tildes ni símbolos", () => {
    expect(sectionId("Qué datos se recopilan")).toBe("que-datos-se-recopilan");
    expect(sectionId("Cuánto tiempo conservo tus datos")).toBe("cuanto-tiempo-conservo-tus-datos");
  });
});

describe("páginas de políticas", () => {
  it("el listado enlaza a cada política", () => {
    const { container } = render(<PoliciesIndexPage />);
    const links = Array.from(container.querySelectorAll<HTMLAnchorElement>("a.policy-row"));
    expect(links.map((a) => a.getAttribute("href"))).toEqual(
      policies.map((p) => `/politicas/${p.slug}`),
    );
    expect(container.querySelectorAll("h1").length).toBe(1);
  });

  it("cada política tiene un solo h1, índice con enlaces a sus secciones y las otras tres políticas", () => {
    for (const policy of policies) {
      const { container, unmount } = render(<PolicyPage policy={policy} />);
      expect(container.querySelectorAll("h1").length).toBe(1);
      const sections = container.querySelectorAll(".policy-section");
      expect(sections.length).toBe(policy.sections.length);
      const tocLinks = Array.from(container.querySelectorAll<HTMLAnchorElement>(".policy-toc a"));
      expect(tocLinks.length).toBe(policy.sections.length);
      for (const link of tocLinks) {
        const id = link.getAttribute("href")?.slice(1) ?? "";
        expect(container.querySelector(`#${id}`)).not.toBeNull();
      }
      const others = container.querySelectorAll(".policy-others a.policy-row");
      expect(others.length).toBe(policies.length - 1);
      expect(container.textContent).toContain("Actualizada el 5 de diciembre de 2026");
      unmount();
    }
  });
});

describe("rutas de políticas", () => {
  it("el listado declara su título, descripción y canónica", () => {
    const head = (
      IndexRoute.options.head as () => {
        meta: { title?: string; content?: string; name?: string }[];
        links: { rel: string; href: string }[];
      }
    )();
    expect(head.meta[0]?.title).toContain("Políticas");
    expect(head.links[0]?.href).toBe("https://iamdisainer.com/politicas");
  });

  it("cada política declara su canónica y una política que no existe da 404", () => {
    const loader = SlugRoute.options.loader as (ctx: { params: { slug: string } }) => {
      slug: string;
    };
    const head = SlugRoute.options.head as (ctx: { loaderData?: { slug: string } }) => {
      meta?: { title?: string }[];
      links?: { rel: string; href: string }[];
    };
    for (const policy of policies) {
      const data = loader({ params: { slug: policy.slug } });
      const result = head({ loaderData: data });
      expect(result.meta?.[0]?.title).toBe(`${policy.title} — DISAINER`);
      expect(result.links?.[0]?.href).toBe(`https://iamdisainer.com/politicas/${policy.slug}`);
    }
    let thrown: unknown;
    try {
      loader({ params: { slug: "no-existe" } });
    } catch (error) {
      thrown = error;
    }
    expect(isNotFound(thrown)).toBe(true);
    expect(findPolicy("no-existe")).toBeUndefined();
  });
});
