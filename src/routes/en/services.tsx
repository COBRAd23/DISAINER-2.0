import { createFileRoute } from "@tanstack/react-router";
import { ServicesIndexPage } from "@/components/site/services-page";
import { servicesHead } from "@/lib/page-heads";

export const Route = createFileRoute("/en/services")({
  head: () => servicesHead("en"),
  component: ServicesIndexPage,
});
