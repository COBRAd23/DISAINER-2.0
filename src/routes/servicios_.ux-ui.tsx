import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/content";
import { services } from "@/lib/site-data";
import { pageHead } from "@/lib/site-seo";
export const Route = createFileRoute("/servicios_/ux-ui")({
  head: () =>
    pageHead(
      "Diseño UX/UI en Zárate, Buenos Aires — DISAINER",
      "Diseño UX/UI en Zárate, Buenos Aires. Wireframes, interfaces en Figma y prototipos navegables para sitios y aplicaciones. Hablemos de tu proyecto.",
      "/servicios/ux-ui",
      [
        { name: "Inicio", path: "/" },
        { name: "Servicios", path: "/servicios" },
        { name: "UX/UI", path: "/servicios/ux-ui" },
      ],
    ),
  component: Page,
});
function Page() {
  const service = services.find((item) => item.slug === "ux-ui");
  if (!service) return null;
  return <ServicePage service={service} />;
}
