import { createFileRoute } from "@tanstack/react-router";
import { ServiceBySlug } from "@/components/site/services-page";
import { serviceHead } from "@/lib/page-heads";

export const Route = createFileRoute("/en/services_/graphic-design")({
  head: () => serviceHead("diseno-grafico", "en"),
  component: () => <ServiceBySlug slug="diseno-grafico" />,
});
