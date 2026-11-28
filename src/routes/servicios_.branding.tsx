import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/content";
import { services } from "@/lib/site-data";
import { pageHead } from "@/lib/site-seo";
export const Route = createFileRoute("/servicios_/branding")({
  head: () =>
    pageHead(
      "Branding en Zárate, Buenos Aires — DISAINER",
      "Branding e identidad visual en Zárate, Buenos Aires. Logotipos, sistemas de marca y dirección visual con personalidad. Hablemos de tu marca.",
      "/servicios/branding",
      [
        { name: "Inicio", path: "/" },
        { name: "Servicios", path: "/servicios" },
        { name: "Branding", path: "/servicios/branding" },
      ],
    ),
  component: Page,
});
function Page() {
  const service = services.find((item) => item.slug === "branding");
  if (!service) return null;
  return <ServicePage service={service} />;
}
