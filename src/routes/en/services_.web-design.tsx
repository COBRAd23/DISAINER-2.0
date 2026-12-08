import { createFileRoute } from "@tanstack/react-router";
import { ServiceBySlug } from "@/components/site/services-page";
import { serviceHead } from "@/lib/page-heads";

export const Route = createFileRoute("/en/services_/web-design")({
  head: () => serviceHead("diseno-web", "en"),
  component: () => <ServiceBySlug slug="diseno-web" />,
});
