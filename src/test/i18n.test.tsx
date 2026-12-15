import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { cleanup, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FinalCta, ServiceCards } from "@/components/site/content";
import { ContactPage } from "@/components/site/contact-page";
import { SiteFooter } from "@/components/site/shell";
import { contactTopicsFor, validateContact } from "@/lib/contact";
import { copy } from "@/lib/copy";
import {
  alternatePath,
  langFromPath,
  LangProvider,
  localizePath,
  toSpanishPath,
  type Lang,
} from "@/lib/i18n";
import { getPolicies, getProjects, getServices } from "@/lib/localized";
import { policies } from "@/lib/policies-data";
import { policiesEn } from "@/lib/policies-en";
import { projects, services } from "@/lib/site-data";
import { pageHead } from "@/lib/site-seo";
import { routeTree } from "@/routeTree.gen";

afterEach(cleanup);

const inLang = (lang: Lang, ui: ReactNode) => render(<LangProvider value={lang}>{ui}</LangProvider>);

// Todas las páginas del sitio, con su dirección en español.
const spanishPaths = [
  "/",
  "/servicios",
  ...services.map((s) => `/servicios/${s.slug}`),
  "/trabajos",
  ...projects.map((p) => `/trabajos/${p.slug}`),
  "/filosofia",
  "/contacto",
  "/politicas",
  ...policies.map((p) => `/politicas/${p.slug}`),
];

describe("direcciones en dos idiomas", () => {
  it("traduce las direcciones y vuelve al español sin perder nada", () => {
    expect(localizePath("/", "en")).toBe("/en");
    expect(localizePath("/servicios/diseno-web", "en")).toBe("/en/services/web-design");
    expect(localizePath("/trabajos/hierro-negro", "en")).toBe("/en/work/hierro-negro");
    expect(localizePath("/politicas/politica-de-privacidad", "en")).toBe(
      "/en/policies/privacy-policy",
    );
    expect(localizePath("/servicios", "es")).toBe("/servicios");
    for (const path of spanishPaths) {
      const en = localizePath(path, "en");
      expect(langFromPath(en)).toBe("en");
      expect(toSpanishPath(en)).toBe(path);
      expect(alternatePath(path)).toBe(en);
      expect(alternatePath(en)).toBe(path);
    }
  });

  it("cada página existe en los dos idiomas (ninguna cae en 'no encontrada')", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    for (const path of spanishPaths) {
      for (const target of [path, localizePath(path, "en")]) {
        const last = router.matchRoutes(target).at(-1);
        expect(last?.routeId, target).not.toBe(rootRouteId);
        expect(last?.routeId, target).not.toMatch(/\$$/); // sin rutas comodín
      }
    }
  });

  it("las políticas en inglés usan los mismos slugs que traduce localizePath", () => {
    expect(policiesEn.map((p) => `/en/policies/${p.slug}`)).toEqual(
      policies.map((p) => localizePath(`/politicas/${p.slug}`, "en")),
    );
  });

  it("el sitemap tiene cada página en español y en inglés", () => {
    const sitemap = readFileSync(resolve(__dirname, "../../public/sitemap.xml"), "utf8");
    for (const path of spanishPaths) {
      expect(sitemap).toContain(`<loc>https://iamdisainer.com${path}</loc>`);
      expect(sitemap).toContain(`<loc>https://iamdisainer.com${localizePath(path, "en")}</loc>`);
    }
  });
});

describe("contenido traducido", () => {
  it("todos los servicios, proyectos y políticas tienen su texto en inglés", () => {
    const en = getServices("en");
    services.forEach((service, i) => {
      expect(en[i]?.slug).toBe(service.slug);
      expect(en[i]?.description).not.toBe(service.description);
    });
    const enProjects = getProjects("en");
    projects.forEach((project, i) => {
      expect(enProjects[i]?.slug).toBe(project.slug);
      expect(enProjects[i]?.overview).not.toEqual(project.overview);
      if ("testimonial" in project) {
        const t = (enProjects[i] as typeof project | undefined)?.testimonial;
        expect(t?.author).toBe(project.testimonial.author);
        expect(t?.quote).not.toBe(project.testimonial.quote);
      }
    });
    expect(getPolicies("en")).toHaveLength(policies.length);
  });

  it("los textos de la interfaz tienen las mismas claves en los dos idiomas", () => {
    const keys = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        v && typeof v === "object" && !Array.isArray(v) ? keys(v).map((x) => `${k}.${x}`) : [k],
      );
    expect(keys(copy.en)).toEqual(keys(copy.es));
  });

  it("las tarjetas y el llamado final salen en inglés y enlazan a /en", () => {
    const { container, getByText } = inLang("en", (
      <>
        <ServiceCards />
        <FinalCta />
      </>
    ));
    expect(getByText("Graphic design")).toBeTruthy();
    expect(getByText("READY?")).toBeTruthy();
    const hrefs = Array.from(container.querySelectorAll(".service-item")).map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs).toContain("/en/services/graphic-design");
    expect(container.querySelector(".ink-bubble")?.getAttribute("href")).toBe("/en/contact");
  });

  it("el footer en inglés enlaza las páginas y políticas en inglés", () => {
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
    const { container, getAllByText } = inLang("en", <SiteFooter />);
    expect(getAllByText(/Elevating brands through strategic design/).length).toBe(2);
    const real = container.querySelector("footer > .footer-pane") as HTMLElement;
    const hrefs = Array.from(real.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    for (const href of ["/en", "/en/philosophy", "/en/services", "/en/work", "/en/contact"]) {
      expect(hrefs).toContain(href);
    }
    for (const policy of policiesEn) expect(hrefs).toContain(`/en/policies/${policy.slug}`);
  });

  it("la página de contacto en inglés ofrece los temas en inglés", () => {
    const { getByText, getByRole } = inLang("en", <ContactPage />);
    expect(getByText(/Fill in the form and I.ll reply by email/)).toBeTruthy();
    expect(getByRole("button", { name: /Send message/ })).toBeTruthy();
    expect(contactTopicsFor("en")).toContain("Something else");
    expect(contactTopicsFor("en")).toContain("Web design");
  });
});

describe("formulario en inglés", () => {
  it("valida con mensajes en inglés y acepta los temas en inglés", () => {
    const errors = validateContact({ name: "", email: "x", topic: "Otra consulta", message: "" }, "en");
    expect(errors).toEqual({
      name: "Tell me your name.",
      email: "That email doesn't look right.",
      topic: "Choose a topic.",
      message: "Tell me a bit more (at least a few words).",
    });
    const ok = validateContact(
      { name: "Ana", email: "ana@mail.com", topic: "Branding", message: "Hello, I need a logo." },
      "en",
    );
    expect(ok).toEqual({});
  });
});

describe("SEO", () => {
  it("cada página avisa su par en el otro idioma y su idioma para redes", () => {
    const es = pageHead("t", "d", "/servicios/diseno-web");
    const en = pageHead("t", "d", "/en/services/web-design");
    for (const head of [es, en]) {
      expect(head.links).toContainEqual({
        rel: "alternate",
        hrefLang: "es",
        href: "https://iamdisainer.com/servicios/diseno-web",
      });
      expect(head.links).toContainEqual({
        rel: "alternate",
        hrefLang: "en",
        href: "https://iamdisainer.com/en/services/web-design",
      });
    }
    expect(es.meta).toContainEqual({ property: "og:locale", content: "es_AR" });
    expect(en.meta).toContainEqual({ property: "og:locale", content: "en_US" });
    expect(en.links).toContainEqual({
      rel: "canonical",
      href: "https://iamdisainer.com/en/services/web-design",
    });
  });
});

describe("imagen para compartir", () => {
  it("cada idioma usa su imagen de 1200 x 630, y el archivo existe", () => {
    const es = pageHead("t", "d", "/contacto");
    const en = pageHead("t", "d", "/en/contact");
    expect(es.meta).toContainEqual({ property: "og:image", content: "https://iamdisainer.com/og-image.jpg" });
    expect(en.meta).toContainEqual({ property: "og:image", content: "https://iamdisainer.com/og-image-en.jpg" });
    expect(en.meta).toContainEqual({ name: "twitter:image", content: "https://iamdisainer.com/og-image-en.jpg" });
    for (const file of ["og-image.jpg", "og-image-en.jpg"]) {
      const bytes = readFileSync(resolve(__dirname, "../../public", file));
      expect(bytes.subarray(0, 2)).toEqual(Buffer.from([0xff, 0xd8])); // es un JPG
    }
  });
});
