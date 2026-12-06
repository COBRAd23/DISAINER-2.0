import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/content";
import { services } from "@/lib/site-data";
import { pageHead } from "@/lib/site-seo";
export const Route = createFileRoute("/servicios_/social-media")({
  head: () =>
    pageHead(
      "Diseño para social media en Zárate, Buenos Aires — DISAINER",
      "Diseño para social media y redes sociales en Zárate, Buenos Aires. Posts, carruseles, stories y sistema visual para que tu perfil se reconozca.",
      "/servicios/social-media",
      [
        { name: "Inicio", path: "/" },
        { name: "Servicios", path: "/servicios" },
        { name: "Social media", path: "/servicios/social-media" },
      ],
    ),
  component: Page,
});
function Page() {
  const service = services.find((item) => item.slug === "social-media");
  if (!service) return null;
  return <ServicePage service={service} />;
}
