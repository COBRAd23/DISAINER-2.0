import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/content";
import { services } from "@/lib/site-data";
import { pageHead } from "@/lib/site-seo";
export const Route = createFileRoute("/servicios_/diseno-grafico")({
  head: () =>
    pageHead(
      "Diseño gráfico en Zárate, Buenos Aires — DISAINER",
      "Diseñador gráfico freelance en Zárate, Buenos Aires. Piezas digitales, diseño editorial, packaging y comunicación visual para tu marca.",
      "/servicios/diseno-grafico",
      [
        { name: "Inicio", path: "/" },
        { name: "Servicios", path: "/servicios" },
        { name: "Diseño gráfico", path: "/servicios/diseno-grafico" },
      ],
    ),
  component: Page,
});
function Page() {
  const service = services.find((item) => item.slug === "diseno-grafico");
  if (!service) return null;
  return <ServicePage service={service} />;
}
