import { createFileRoute } from "@tanstack/react-router";
import { ServiceBySlug } from "@/components/site/services-page";
import { serviceHead } from "@/lib/page-heads";

export const Route = createFileRoute("/en/services_/branding")({
  head: () => serviceHead("branding", "en"),
  component: () => <ServiceBySlug slug="branding" />,
});
