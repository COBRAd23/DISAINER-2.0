import { createFileRoute } from "@tanstack/react-router";
import { ServiceBySlug } from "@/components/site/services-page";
import { serviceHead } from "@/lib/page-heads";

export const Route = createFileRoute("/en/services_/social-media")({
  head: () => serviceHead("social-media", "en"),
  component: () => <ServiceBySlug slug="social-media" />,
});
