import { describe, expect, it } from "vitest";
import { areas, instagram, projects, services, whatsapp } from "@/lib/site-data";

describe("DISAINER contact and service rules", () => {
  it("contacts the requested WhatsApp number", () => {
    expect(whatsapp).toBe("https://wa.me/5491161030981");
  });
  it("uses the requested Instagram account", () => {
    expect(instagram).toBe("https://www.instagram.com/iamdisainer/");
  });
  it("serves the seven requested areas", () => {
    expect(areas).toEqual([
      "Zárate",
      "Campana",
      "Baradero",
      "Belén de Escobar",
      "CABA",
      "Rosario",
      "La Plata",
    ]);
  });
  it("contains all nine requested project destinations", () => {
    expect(projects.map((project) => project.slug)).toEqual([
      "ales",
      "daab",
      "hierro-negro",
      "kamala",
      "laurel",
      "mucamo",
      "nico",
      "queseamasa",
      "wonder",
    ]);
  });
  it("offers the five service destinations", () => {
    expect(services.map((service) => service.slug)).toEqual([
      "diseno-grafico",
      "branding",
      "diseno-web",
      "redes-sociales",
      "ux-ui",
    ]);
  });
});