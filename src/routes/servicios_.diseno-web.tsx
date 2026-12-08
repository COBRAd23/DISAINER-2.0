import { createFileRoute } from "@tanstack/react-router";
import { ServiceBySlug } from "@/components/site/services-page";
import { serviceHead } from "@/lib/page-heads";

export const Route = createFileRoute("/servicios_/diseno-web")({
  head: () => serviceHead("diseno-web", "es"),
  component: () => <ServiceBySlug slug="diseno-web" />,
});
