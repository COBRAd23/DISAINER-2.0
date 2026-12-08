import { createFileRoute } from "@tanstack/react-router";
import { ServiceBySlug } from "@/components/site/services-page";
import { serviceHead } from "@/lib/page-heads";

export const Route = createFileRoute("/servicios_/branding")({
  head: () => serviceHead("branding", "es"),
  component: () => <ServiceBySlug slug="branding" />,
});
