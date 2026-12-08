import { createFileRoute } from "@tanstack/react-router";
import { ServiceBySlug } from "@/components/site/services-page";
import { serviceHead } from "@/lib/page-heads";

export const Route = createFileRoute("/servicios_/social-media")({
  head: () => serviceHead("social-media", "es"),
  component: () => <ServiceBySlug slug="social-media" />,
});
