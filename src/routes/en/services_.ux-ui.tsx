import { createFileRoute } from "@tanstack/react-router";
import { ServiceBySlug } from "@/components/site/services-page";
import { serviceHead } from "@/lib/page-heads";

export const Route = createFileRoute("/en/services_/ux-ui")({
  head: () => serviceHead("ux-ui", "en"),
  component: () => <ServiceBySlug slug="ux-ui" />,
});
