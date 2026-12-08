import { createFileRoute } from "@tanstack/react-router";
import { ServiceBySlug } from "@/components/site/services-page";
import { serviceHead } from "@/lib/page-heads";

export const Route = createFileRoute("/servicios_/ux-ui")({
  head: () => serviceHead("ux-ui", "es"),
  component: () => <ServiceBySlug slug="ux-ui" />,
});
