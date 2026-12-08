import { createFileRoute } from "@tanstack/react-router";
import { WorksPage } from "@/components/site/works-page";
import { worksHead } from "@/lib/page-heads";

export const Route = createFileRoute("/trabajos")({
  head: () => worksHead("es"),
  component: WorksPage,
});
