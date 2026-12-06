import { describe, expect, it } from "vitest";
import { Route as socialRoute } from "@/routes/servicios_.social-media";
import { Route as uxRoute } from "@/routes/servicios_.ux-ui";
import { services } from "@/lib/site-data";

// Cada servicio tiene su archivo de ruta propio: si se suma un servicio a site-data.ts y falta su ruta,
// la página da 404. Esta prueba cubre los dos servicios nuevos.
const cases = [
  { slug: "social-media", route: socialRoute, words: ["social media", "Zárate"] },
  { slug: "ux-ui", route: uxRoute, words: ["UX/UI", "Zárate"] },
];

describe("rutas de servicios nuevos", () => {
  for (const { slug, route, words } of cases) {
    it(`/servicios/${slug} existe, tiene su servicio y su SEO propio`, () => {
      expect(services.some((service) => service.slug === slug)).toBe(true);
      expect(typeof route.options.component).toBe("function");
      const head = JSON.stringify(route.options.head?.({} as never));
      expect(head).toContain(`https://iamdisainer.com/servicios/${slug}`);
      for (const word of words) expect(head.toLowerCase()).toContain(word.toLowerCase());
    });
  }
});
