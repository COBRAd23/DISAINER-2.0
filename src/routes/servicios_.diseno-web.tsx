import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/content";
import { services } from "@/lib/site-data";
import { pageHead } from "@/lib/site-seo";
export const Route = createFileRoute("/servicios_/diseno-web")({
  head: () =>
    pageHead(
      "Diseño web en Zárate, Buenos Aires — DISAINER",
      "Diseñador web freelance en Zárate, Buenos Aires. Sitios rápidos, adaptados a celulares y preparados para que encuentren tu negocio.",
      "/servicios/diseno-web",
      [
        { name: "Inicio", path: "/" },
        { name: "Servicios", path: "/servicios" },
        { name: "Diseño web", path: "/servicios/diseno-web" },
      ],
    ),
  component: Page,
});
function Page() {
  const service = services.find((item) => item.slug === "diseno-web");
  if (!service) return null;
  return <ServicePage service={service} />;
}
